import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { DayLog } from '@/types';

export interface UseDateRangeReturn {
  /** Logs keyed by date string */
  logs: Record<string, DayLog>;
  loading: boolean;
  error: Error | null;
}

/**
 * Real-time subscription to logs within a date range (inclusive).
 * Both startDate and endDate are YYYY-MM-DD format.
 */
export function useDateRange(
  uid: string | null,
  startDate: string,
  endDate: string
): UseDateRangeReturn {
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setLogs({});
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.logs(uid)),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'asc')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, DayLog> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as DayLog;
          if (data.date) next[data.date] = data;
        });
        setLogs(next);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useDateRange error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return unsub;
  }, [uid, startDate, endDate]);

  return { logs, loading, error };
}
