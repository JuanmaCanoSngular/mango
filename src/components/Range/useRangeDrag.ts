import {
  useEffect,
  useRef,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type SetStateAction,
} from 'react';
import type { RangeHandleId } from '../../types/range';

type UseRangeDragParams = {
  getValueFromClientX: (clientX: number) => number;
  updateHandleValue: (handle: RangeHandleId, nextRawValue: number) => void;
  setDraggingHandle: Dispatch<SetStateAction<RangeHandleId | null>>;
  setHoveredHandle: Dispatch<SetStateAction<RangeHandleId | null>>;
};

export default function useRangeDrag({
  getValueFromClientX,
  updateHandleValue,
  setDraggingHandle,
  setHoveredHandle,
}: UseRangeDragParams) {
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const startDragging =
    (handle: RangeHandleId) => (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      cleanupRef.current?.();
      setDraggingHandle(handle);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        updateHandleValue(handle, getValueFromClientX(moveEvent.clientX));
      };

      const handlePointerUp = () => {
        setDraggingHandle(null);
        setHoveredHandle(null);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        cleanupRef.current = null;
      };

      cleanupRef.current = handlePointerUp;
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    };

  return { startDragging };
}
