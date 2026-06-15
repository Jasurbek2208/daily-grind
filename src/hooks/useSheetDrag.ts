import { useDragControls, type PanInfo } from 'framer-motion';
import type { PointerEvent as ReactPointerEvent } from 'react';

/** Drag distance (px) past which release closes the sheet */
const CLOSE_OFFSET = 110;
/** Downward flick velocity (px/s) past which release closes the sheet */
const CLOSE_VELOCITY = 600;

export interface SheetDrag {
  /** Spread onto the sheet's <motion.div> */
  dragProps: {
    drag: 'y';
    dragControls: ReturnType<typeof useDragControls>;
    dragListener: false;
    dragConstraints: { top: number; bottom: number };
    dragElastic: { top: number; bottom: number };
    onDragEnd: (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
  };
  /** Attach to the grab handle: onPointerDown={startDrag} */
  startDrag: (e: ReactPointerEvent) => void;
}

/**
 * Reusable swipe-down-to-close behaviour for bottom-sheet modals.
 *
 * The sheet itself does NOT capture drags (`dragListener: false`); only the
 * grab handle starts a drag via `startDrag`. This is the key to being bug-free:
 * scrollable sheet content keeps its native scroll, and the drag gesture is only
 * ever triggered from the handle — so the two never fight each other.
 */
export function useSheetDrag(onClose: () => void): SheetDrag {
  const controls = useDragControls();
  return {
    dragProps: {
      drag: 'y',
      dragControls: controls,
      dragListener: false,
      dragConstraints: { top: 0, bottom: 0 },
      dragElastic: { top: 0, bottom: 0.6 },
      onDragEnd: (_e, info) => {
        if (info.offset.y > CLOSE_OFFSET || info.velocity.y > CLOSE_VELOCITY) {
          onClose();
        }
      }
    },
    startDrag: (e) => controls.start(e)
  };
}
