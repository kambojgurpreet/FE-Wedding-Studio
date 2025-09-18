import { useEffect, useRef, useCallback } from 'react';

interface TouchPoint {
  x: number;
  y: number;
  timestamp: number;
}

interface SwipeEvent {
  direction: 'left' | 'right' | 'up' | 'down';
  distance: number;
  duration: number;
  velocity: number;
}

interface PinchEvent {
  scale: number;
  center: TouchPoint;
}

interface TapEvent {
  x: number;
  y: number;
  isDoubleTap: boolean;
}

interface TouchGestureOptions {
  onSwipe?: (event: SwipeEvent) => void;
  onPinch?: (event: PinchEvent) => void;
  onTap?: (event: TapEvent) => void;
  onLongPress?: (event: TouchPoint) => void;
  swipeThreshold?: number;
  pinchThreshold?: number;
  longPressDelay?: number;
  doubleTapDelay?: number;
  preventDefault?: boolean;
}

const useTouchGestures = (
  elementRef: React.RefObject<HTMLElement>,
  options: TouchGestureOptions = {}
) => {
  const {
    onSwipe,
    onPinch,
    onTap,
    onLongPress,
    swipeThreshold = 50,
    pinchThreshold = 0.1,
    longPressDelay = 500,
    doubleTapDelay = 300,
    preventDefault = false
  } = options;

  // Touch state
  const touchState = useRef({
    touches: new Map<number, TouchPoint>(),
    startTouch: null as TouchPoint | null,
    lastTap: null as TouchPoint | null,
    longPressTimer: null as NodeJS.Timeout | null,
    initialDistance: 0,
    initialScale: 1
  });

  // Calculate distance between two points
  const getDistance = useCallback((point1: TouchPoint, point2: TouchPoint): number => {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  // Calculate distance between two touch points
  const getTouchDistance = useCallback((touch1: Touch, touch2: Touch): number => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  // Get touch point from touch event
  const getTouchPoint = useCallback((touch: Touch): TouchPoint => ({
    x: touch.clientX,
    y: touch.clientY,
    timestamp: Date.now()
  }), []);

  // Handle touch start
  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (preventDefault) {
      event.preventDefault();
    }

    const touches = Array.from(event.touches);
    const touch = touches[0];
    const touchPoint = getTouchPoint(touch);

    touchState.current.startTouch = touchPoint;
    touchState.current.touches.clear();

    // Store all touches
    touches.forEach((t, index) => {
      touchState.current.touches.set(index, getTouchPoint(t));
    });

    // Handle pinch gesture initialization
    if (touches.length === 2) {
      touchState.current.initialDistance = getTouchDistance(touches[0], touches[1]);
      touchState.current.initialScale = 1;
    }

    // Start long press timer
    if (onLongPress && touches.length === 1) {
      touchState.current.longPressTimer = setTimeout(() => {
        onLongPress(touchPoint);
        touchState.current.longPressTimer = null;
      }, longPressDelay);
    }
  }, [onLongPress, longPressDelay, preventDefault, getTouchPoint, getTouchDistance]);

  // Handle touch move
  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (preventDefault) {
      event.preventDefault();
    }

    const touches = Array.from(event.touches);

    // Clear long press timer on move
    if (touchState.current.longPressTimer) {
      clearTimeout(touchState.current.longPressTimer);
      touchState.current.longPressTimer = null;
    }

    // Handle pinch gesture
    if (touches.length === 2 && onPinch) {
      const currentDistance = getTouchDistance(touches[0], touches[1]);
      const scale = currentDistance / touchState.current.initialDistance;
      
      if (Math.abs(scale - touchState.current.initialScale) > pinchThreshold) {
        const center = {
          x: (touches[0].clientX + touches[1].clientX) / 2,
          y: (touches[0].clientY + touches[1].clientY) / 2,
          timestamp: Date.now()
        };

        onPinch({ scale, center });
        touchState.current.initialScale = scale;
      }
    }
  }, [onPinch, pinchThreshold, preventDefault, getTouchDistance]);

  // Handle touch end
  const handleTouchEnd = useCallback((event: TouchEvent) => {
    if (preventDefault) {
      event.preventDefault();
    }

    const { startTouch, lastTap, longPressTimer } = touchState.current;

    // Clear long press timer
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      touchState.current.longPressTimer = null;
    }

    // Handle tap and swipe gestures (only for single touch)
    if (startTouch && event.changedTouches.length === 1) {
      const endTouch = getTouchPoint(event.changedTouches[0]);
      const distance = getDistance(startTouch, endTouch);
      const duration = endTouch.timestamp - startTouch.timestamp;

      // Handle swipe gesture
      if (distance >= swipeThreshold && onSwipe) {
        const dx = endTouch.x - startTouch.x;
        const dy = endTouch.y - startTouch.y;
        const velocity = distance / duration;

        let direction: SwipeEvent['direction'];
        if (Math.abs(dx) > Math.abs(dy)) {
          direction = dx > 0 ? 'right' : 'left';
        } else {
          direction = dy > 0 ? 'down' : 'up';
        }

        onSwipe({ direction, distance, duration, velocity });
      }
      // Handle tap gesture
      else if (distance < swipeThreshold && onTap) {
        const isDoubleTap = 
          lastTap && 
          getDistance(endTouch, lastTap) < 50 && 
          endTouch.timestamp - lastTap.timestamp < doubleTapDelay;

        onTap({
          x: endTouch.x,
          y: endTouch.y,
          isDoubleTap: isDoubleTap || false
        });

        touchState.current.lastTap = isDoubleTap ? null : endTouch;
      }
    }

    // Clear touch state
    touchState.current.touches.clear();
    touchState.current.startTouch = null;
  }, [
    onSwipe, onTap, swipeThreshold, doubleTapDelay, preventDefault,
    getTouchPoint, getDistance
  ]);

  // Attach event listeners
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Add touch event listeners
    element.addEventListener('touchstart', handleTouchStart, { passive: !preventDefault });
    element.addEventListener('touchmove', handleTouchMove, { passive: !preventDefault });
    element.addEventListener('touchend', handleTouchEnd, { passive: !preventDefault });

    // Cleanup
    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);

      // Clear any pending timers
      if (touchState.current.longPressTimer) {
        clearTimeout(touchState.current.longPressTimer);
      }
    };
  }, [
    elementRef, handleTouchStart, handleTouchMove, handleTouchEnd, preventDefault
  ]);

  // Return gesture state and utilities
  return {
    isTouch: touchState.current.touches.size > 0,
    touchCount: touchState.current.touches.size,
    clearGestures: useCallback(() => {
      touchState.current.touches.clear();
      touchState.current.startTouch = null;
      touchState.current.lastTap = null;
      if (touchState.current.longPressTimer) {
        clearTimeout(touchState.current.longPressTimer);
        touchState.current.longPressTimer = null;
      }
    }, [])
  };
};

export default useTouchGestures;
