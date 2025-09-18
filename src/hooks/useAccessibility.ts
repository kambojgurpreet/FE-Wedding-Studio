import { useState, useEffect, useCallback, useRef } from 'react';

interface AccessibilityOptions {
  announcements?: boolean;
  focusManagement?: boolean;
  keyboardNavigation?: boolean;
  highContrast?: boolean;
  reducedMotion?: boolean;
}

interface AccessibilityState {
  isHighContrast: boolean;
  isReducedMotion: boolean;
  isDarkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  announcements: string[];
}

interface AccessibilityActions {
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  setFocus: (element: HTMLElement | null) => void;
  trapFocus: (container: HTMLElement) => () => void;
  enableHighContrast: () => void;
  disableHighContrast: () => void;
  toggleDarkMode: () => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  skipToContent: () => void;
  handleKeyboardNavigation: (event: KeyboardEvent, options?: { onEscape?: () => void; onEnter?: () => void }) => void;
}

const useAccessibility = (options: AccessibilityOptions = {}): AccessibilityState & AccessibilityActions => {
  const {
    announcements = true,
    focusManagement = true,
    keyboardNavigation = true,
    highContrast = true,
    reducedMotion = true
  } = options;

  // State management
  const [state, setState] = useState<AccessibilityState>({
    isHighContrast: false,
    isReducedMotion: false,
    isDarkMode: false,
    fontSize: 'medium',
    announcements: []
  });

  // Refs for accessibility features
  const liveRegionRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const focusTrapRef = useRef<(() => void) | null>(null);

  // Initialize accessibility features
  useEffect(() => {
    // Create live region for announcements
    if (announcements && !liveRegionRef.current) {
      const liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      liveRegion.id = 'accessibility-live-region';
      document.body.appendChild(liveRegion);
      liveRegionRef.current = liveRegion;
    }

    // Detect user preferences
    const detectPreferences = () => {
      if (highContrast) {
        const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
        setState(prev => ({ ...prev, isHighContrast: prefersHighContrast }));
      }

      if (reducedMotion) {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setState(prev => ({ ...prev, isReducedMotion: prefersReducedMotion }));
      }

      // Check for dark mode preference
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const savedTheme = localStorage.getItem('wedding-studio-theme');
      const isDarkMode = savedTheme ? savedTheme === 'dark' : prefersDarkMode;
      setState(prev => ({ ...prev, isDarkMode }));

      // Check for saved font size
      const savedFontSize = localStorage.getItem('wedding-studio-font-size') as 'small' | 'medium' | 'large';
      if (savedFontSize) {
        setState(prev => ({ ...prev, fontSize: savedFontSize }));
      }
    };

    detectPreferences();

    // Listen for preference changes
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleContrastChange = (e: MediaQueryListEvent) => {
      if (highContrast) {
        setState(prev => ({ ...prev, isHighContrast: e.matches }));
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (reducedMotion) {
        setState(prev => ({ ...prev, isReducedMotion: e.matches }));
      }
    };

    const handleDarkModeChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('wedding-studio-theme')) {
        setState(prev => ({ ...prev, isDarkMode: e.matches }));
      }
    };

    contrastQuery.addEventListener('change', handleContrastChange);
    motionQuery.addEventListener('change', handleMotionChange);
    darkModeQuery.addEventListener('change', handleDarkModeChange);

    return () => {
      contrastQuery.removeEventListener('change', handleContrastChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      darkModeQuery.removeEventListener('change', handleDarkModeChange);
      
      if (liveRegionRef.current) {
        document.body.removeChild(liveRegionRef.current);
      }
    };
  }, [announcements, highContrast, reducedMotion]);

  // Apply theme changes to document
  useEffect(() => {
    if (state.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  // Apply font size changes
  useEffect(() => {
    const fontSize = {
      small: '14px',
      medium: '16px',
      large: '18px'
    }[state.fontSize];

    document.documentElement.style.fontSize = fontSize;
  }, [state.fontSize]);

  // Announce messages to screen readers
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!announcements || !liveRegionRef.current) return;

    liveRegionRef.current.setAttribute('aria-live', priority);
    liveRegionRef.current.textContent = message;

    // Add to announcements history
    setState(prev => ({
      ...prev,
      announcements: [...prev.announcements.slice(-9), message] // Keep last 10 announcements
    }));

    // Clear the announcement after a delay
    setTimeout(() => {
      if (liveRegionRef.current) {
        liveRegionRef.current.textContent = '';
      }
    }, 1000);
  }, [announcements]);

  // Focus management
  const setFocus = useCallback((element: HTMLElement | null) => {
    if (!focusManagement || !element) return;

    // Store previous focus
    previousFocusRef.current = document.activeElement as HTMLElement;

    // Set focus with timeout to ensure element is rendered
    requestAnimationFrame(() => {
      element.focus();
    });
  }, [focusManagement]);

  // Focus trap for modals and dialogs
  const trapFocus = useCallback((container: HTMLElement): (() => void) => {
    if (!focusManagement) return () => {};

    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    const cleanup = () => {
      container.removeEventListener('keydown', handleTabKey);
      
      // Return focus to previous element
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };

    focusTrapRef.current = cleanup;
    return cleanup;
  }, [focusManagement]);

  // High contrast mode
  const enableHighContrast = useCallback(() => {
    setState(prev => ({ ...prev, isHighContrast: true }));
    document.documentElement.classList.add('high-contrast');
    announce('High contrast mode enabled');
  }, [announce]);

  const disableHighContrast = useCallback(() => {
    setState(prev => ({ ...prev, isHighContrast: false }));
    document.documentElement.classList.remove('high-contrast');
    announce('High contrast mode disabled');
  }, [announce]);

  // Dark mode toggle
  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !state.isDarkMode;
    setState(prev => ({ ...prev, isDarkMode: newDarkMode }));
    localStorage.setItem('wedding-studio-theme', newDarkMode ? 'dark' : 'light');
    announce(newDarkMode ? 'Dark mode enabled' : 'Light mode enabled');
  }, [state.isDarkMode, announce]);

  // Font size adjustment
  const setFontSize = useCallback((size: 'small' | 'medium' | 'large') => {
    setState(prev => ({ ...prev, fontSize: size }));
    localStorage.setItem('wedding-studio-font-size', size);
    announce(`Font size set to ${size}`);
  }, [announce]);

  // Skip to main content
  const skipToContent = useCallback(() => {
    const mainContent = document.getElementById('main-content') || document.querySelector('main');
    if (mainContent) {
      mainContent.setAttribute('tabindex', '-1');
      mainContent.focus();
      announce('Skipped to main content');
    }
  }, [announce]);

  // Keyboard navigation handler
  const handleKeyboardNavigation = useCallback((
    event: KeyboardEvent,
    options: { onEscape?: () => void; onEnter?: () => void } = {}
  ) => {
    if (!keyboardNavigation) return;

    const { onEscape, onEnter } = options;

    switch (event.key) {
      case 'Escape':
        if (onEscape) {
          event.preventDefault();
          onEscape();
        }
        break;
      case 'Enter':
      case ' ':
        if (onEnter && event.target instanceof HTMLElement && 
            !['INPUT', 'TEXTAREA', 'BUTTON'].includes(event.target.tagName)) {
          event.preventDefault();
          onEnter();
        }
        break;
      case 'Tab':
        // Allow default tab behavior, but ensure focus is visible
        setTimeout(() => {
          const focusedElement = document.activeElement as HTMLElement;
          if (focusedElement) {
            focusedElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 0);
        break;
    }
  }, [keyboardNavigation]);

  return {
    // State
    ...state,
    
    // Actions
    announce,
    setFocus,
    trapFocus,
    enableHighContrast,
    disableHighContrast,
    toggleDarkMode,
    setFontSize,
    skipToContent,
    handleKeyboardNavigation
  };
};

export default useAccessibility;
