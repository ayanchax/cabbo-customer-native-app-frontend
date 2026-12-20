import { useCallback, type ComponentRef, type RefObject } from "react";
import { type GestureResponderEvent, View } from "react-native";

export function useTouchOutside(
  ref: RefObject<ComponentRef<typeof View> | null>,
  onOutside: () => void,
  enabled = true,
) {
  return useCallback((event: GestureResponderEvent) => {
    const view = ref.current;
    if (enabled && view) {
      const { pageX, pageY } = event.nativeEvent;
      view.measure((_x, _y, width, height, left, top) => {
        if (ref.current !== view) return;
        if (pageX < left || pageX > left + width || pageY < top || pageY > top + height) {
          onOutside();
        }
      });
    }
    // Observe the touch without taking it away from the target control.
    return false;
  }, [enabled, onOutside, ref]);
}
