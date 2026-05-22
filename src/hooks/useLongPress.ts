import { useCallback, useEffect, useRef } from 'react';

export interface UseLongPressOptions {
  /** Single quick tap (no long press) */
  onClick?: () => void;
  /** Threshold reached — long-press confirmed */
  onLongPressStart?: () => void;
  /** Repeatedly while pressing */
  onLongPressTick?: () => void;
  /** Released after a long press */
  onLongPressEnd?: () => void;
  /** ms to wait before long-press starts */
  longPressDelay?: number;
  /** ms between ticks */
  tickInterval?: number;
  /** Disable handlers */
  disabled?: boolean;
}

export interface LongPressHandlers {
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
  onTouchStart: () => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  onTouchCancel: () => void;
}

/**
 * Detects a long-press gesture and fires periodic "tick" events while held.
 * Useful for rapid-incrementing a counter.
 */
export function useLongPress({
  onClick,
  onLongPressStart,
  onLongPressTick,
  onLongPressEnd,
  longPressDelay = 380,
  tickInterval = 130,
  disabled
}: UseLongPressOptions): LongPressHandlers {
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const isLongPressRef = useRef(false);
  const pressingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (disabled) return;
    pressingRef.current = true;
    isLongPressRef.current = false;

    timeoutRef.current = window.setTimeout(() => {
      if (!pressingRef.current) return;
      isLongPressRef.current = true;
      onLongPressStart?.();
      intervalRef.current = window.setInterval(() => {
        if (pressingRef.current) onLongPressTick?.();
      }, tickInterval);
    }, longPressDelay);
  }, [disabled, longPressDelay, tickInterval, onLongPressStart, onLongPressTick]);

  const stop = useCallback(() => {
    pressingRef.current = false;
    clearTimers();
    if (isLongPressRef.current) {
      onLongPressEnd?.();
    } else {
      onClick?.();
    }
    isLongPressRef.current = false;
  }, [clearTimers, onClick, onLongPressEnd]);

  const cancel = useCallback(() => {
    pressingRef.current = false;
    clearTimers();
    isLongPressRef.current = false;
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return {
    onMouseDown: (e) => {
      e.preventDefault();
      start();
    },
    onMouseUp: stop,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchEnd: (e) => {
      e.preventDefault();
      stop();
    },
    onTouchCancel: cancel
  };
}

/** Tiny helper to trigger device haptic feedback if available */
export function vibrate(pattern: number | number[] = 30): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}
