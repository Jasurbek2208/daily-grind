import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  query,
  orderBy,
  limit as firestoreLimit,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { streamChat, DeepSeekError, type DeepSeekMessage } from '@/lib/deepseek';
import { buildSystemPrompt, trimHistory } from '@/lib/aiContext';
import { classifyIntent } from '@/lib/nlu';
import { EXERCISE_MAP } from '@/config/exercises';
import { FOOD_MAP } from '@/config/foods';
import { nanoId } from '@/lib/utils';
import type { ChatMessage, DayLog, UserProfile, NLUIntent } from '@/types';
import type { UseStatsReturn } from './useStats';
import type { UseTodayLogReturn } from './useTodayLog';

interface UseChatInput {
  uid: string | null;
  profile: UserProfile | null;
  today: UseTodayLogReturn;
  stats: UseStatsReturn;
  apiKey: string | null;
}

export interface StreamingMessage {
  id: string;
  content: string;
}

export interface UseChatReturn {
  messages: ChatMessage[];
  streaming: StreamingMessage | null;
  sending: boolean;
  error: string | null;
  send: (text: string) => Promise<void>;
  abort: () => void;
  clear: () => Promise<void>;
}

export function useChat({ uid, profile, today, stats, apiKey }: UseChatInput): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState<StreamingMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Subscribe to chat history
  useEffect(() => {
    if (!uid) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.chatMessages(uid)),
      orderBy('timestamp', 'asc'),
      firestoreLimit(50)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => d.data() as ChatMessage));
      },
      (err) => console.error('useChat err:', err)
    );

    return unsub;
  }, [uid]);

  async function saveMessage(msg: ChatMessage) {
    if (!uid) return;
    const ref = doc(db, COLLECTIONS.chatMessages(uid), msg.id);
    await setDoc(ref, msg);
  }

  /** Handle an intent locally without calling AI (when possible) */
  async function handleLocalIntent(intent: NLUIntent): Promise<string | null> {
    if (intent.type === 'log_exercise' && intent.entities?.exerciseId && intent.entities?.count) {
      const ex = EXERCISE_MAP[intent.entities.exerciseId];
      const before = today.log?.exercises?.[intent.entities.exerciseId] ?? 0;
      await today.addReps(intent.entities.exerciseId, intent.entities.count);
      const after = before + intent.entities.count;
      const met = after >= ex.target;
      return `${ex.emoji} +${intent.entities.count} ${ex.name} qo'shildi! Endi ${after}/${ex.target}${met ? " — ✅ bajarildi!" : ''}.`;
    }

    if (intent.type === 'log_food' && intent.entities?.foodId && intent.entities?.grams) {
      const food = FOOD_MAP[intent.entities.foodId];
      if (food) {
        // Compute servings from grams (rough: assume serving is base unit)
        // For simplicity, just add 1 serving
        await today.addFood(food, 1);
        return `${food.emoji} ${food.name} qo'shildi (+${food.protein}g protein).`;
      }
    }

    return null;
  }

  const send = useCallback(
    async (text: string) => {
      if (!uid || !profile || !text.trim() || sending) return;
      setError(null);

      const userMsg: ChatMessage = {
        id: nanoId(12),
        role: 'user',
        content: text.trim(),
        timestamp: Date.now()
      };

      // NLU classification
      const intent = classifyIntent(text);
      userMsg.intent = intent;

      setSending(true);

      try {
        // Save user message immediately
        await saveMessage(userMsg);

        // Try to handle locally (fast path, no AI call)
        const localReply = await handleLocalIntent(intent);
        if (localReply) {
          const aiMsg: ChatMessage = {
            id: nanoId(12),
            role: 'assistant',
            content: localReply,
            timestamp: Date.now()
          };
          await saveMessage(aiMsg);
          setSending(false);
          return;
        }

        // Otherwise call AI
        if (!apiKey) {
          throw new DeepSeekError("AI kalit sozlanmagan. Sozlamalardan kalit qo'shing.");
        }

        const systemPrompt = buildSystemPrompt({
          profile,
          todayLog: today.log,
          stats: {
            currentStreak: stats.currentStreak,
            bestStreak: stats.bestStreak,
            totalReps: stats.totalReps,
            completedDays: stats.completedDays,
            activeDays: stats.activeDays
          }
        });

        const history = trimHistory(messages, 10);
        const aiMessages: DeepSeekMessage[] = [
          { role: 'system', content: systemPrompt },
          ...history.map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content
          })),
          { role: 'user', content: text.trim() }
        ];

        // Stream the response
        const aiId = nanoId(12);
        setStreaming({ id: aiId, content: '' });

        abortRef.current = new AbortController();
        let accumulated = '';

        for await (const chunk of streamChat(
          aiMessages,
          { apiKey, temperature: 0.7, maxTokens: 800 },
          abortRef.current.signal
        )) {
          accumulated += chunk;
          setStreaming({ id: aiId, content: accumulated });
        }

        // Save final message
        if (accumulated) {
          const aiMsg: ChatMessage = {
            id: aiId,
            role: 'assistant',
            content: accumulated,
            timestamp: Date.now()
          };
          await saveMessage(aiMsg);
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          // User aborted — save partial if any
          return;
        }
        const message = err instanceof DeepSeekError ? err.message : (err as Error).message;
        setError(message);
        console.error('Chat error:', err);

        // Save error as a system message so user sees it in chat history
        const errMsg: ChatMessage = {
          id: nanoId(12),
          role: 'system',
          content: `⚠️ ${message}`,
          timestamp: Date.now()
        };
        await saveMessage(errMsg).catch(() => {});
      } finally {
        setSending(false);
        setStreaming(null);
        abortRef.current = null;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uid, profile, today, stats, apiKey, messages, sending]
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(null);
    setSending(false);
  }, []);

  const clear = useCallback(async () => {
    if (!uid) return;
    const snap = await getDocs(collection(db, COLLECTIONS.chatMessages(uid)));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }, [uid]);

  return { messages, streaming, sending, error, send, abort, clear };
}

// Re-export for downstream use
export { deleteDoc };
