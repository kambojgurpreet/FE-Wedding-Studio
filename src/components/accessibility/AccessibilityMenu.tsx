import React, { useState } from 'react';
import { 
  FiSettings, FiType, FiEye, FiSun, FiMoon, FiVolume2, FiVolumeX,
  FiZoomIn, FiZoomOut, FiRotateCcw, FiCheck, FiX
} from 'react-icons/fi';
import useAccessibility from '../../hooks/useAccessibility';

// Type assertion to fix React 19 compatibility with react-icons
const Settings = FiSettings as React.ComponentType<any>;
const Type = FiType as React.ComponentType<any>;
const Eye = FiEye as React.ComponentType<any>;
const Sun = FiSun as React.ComponentType<any>;
const Moon = FiMoon as React.ComponentType<any>;
const Volume2 = FiVolume2 as React.ComponentType<any>;
const VolumeX = FiVolumeX as React.ComponentType<any>;
const ZoomIn = FiZoomIn as React.ComponentType<any>;
const ZoomOut = FiZoomOut as React.ComponentType<any>;
const RotateCcw = FiRotateCcw as React.ComponentType<any>;
const Check = FiCheck as React.ComponentType<any>;
const X = FiX as React.ComponentType<any>;

interface AccessibilityMenuProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const AccessibilityMenu: React.FC<AccessibilityMenuProps> = ({
  isOpen,
  onClose,
  className = ''
}) => {
  const {
    isDarkMode,
    isHighContrast,
    fontSize,
    announce,
    toggleDarkMode,
    enableHighContrast,
    disableHighContrast,
    setFontSize,
    handleKeyboardNavigation
  } = useAccessibility();

  const [soundEnabled, setSoundEnabled] = useState(true);

  // Handle menu close
  const handleClose = () => {
    onClose();
    announce('Accessibility menu closed');
  };

  // Handle keyboard navigation in menu
  const handleMenuKeydown = (event: React.KeyboardEvent) => {
    handleKeyboardNavigation(event.nativeEvent, {
      onEscape: handleClose
    });
  };

  // Toggle sound feedback
  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    localStorage.setItem('wedding-studio-sound', newState.toString());
    announce(newState ? 'Sound feedback enabled' : 'Sound feedback disabled');
  };

  // Reset all accessibility settings
  const resetSettings = () => {
    setFontSize('medium');
    if (isHighContrast) {
      disableHighContrast();
    }
    if (isDarkMode) {
      toggleDarkMode();
    }
    setSoundEnabled(true);
    localStorage.removeItem('wedding-studio-sound');
    announce('Accessibility settings reset to defaults');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-50">
      {/* Accessibility Menu Panel */}
      <div 
        className={`
          bg-white dark:bg-gray-900 rounded-t-2xl w-full max-w-md mx-4 mb-0 
          transform transition-transform duration-300 shadow-2xl
          ${className}
        `}
        role="dialog"
        aria-modal="true"
        aria-labelledby="accessibility-menu-title"
        onKeyDown={handleMenuKeydown}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-primary-600" />
            <h2 
              id="accessibility-menu-title" 
              className="text-xl font-semibold text-gray-900 dark:text-white"
            >
              Accessibility
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 focus-visible"
            aria-label="Close accessibility menu"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Menu Content */}
        <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
          {/* Theme Section */}
          <section>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Visual Theme
            </h3>
            <div className="space-y-3">
              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className={`
                  w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200
                  ${isDarkMode 
                    ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }
                  focus-visible
                `}
                aria-pressed={isDarkMode}
                aria-describedby="dark-mode-description"
              >
                <div className="flex items-center gap-3">
                  {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                  <div className="text-left">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                    </div>
                    <div id="dark-mode-description" className="text-sm text-gray-600 dark:text-gray-400">
                      {isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                    </div>
                  </div>
                </div>
                {isDarkMode && <Check className="w-5 h-5 text-primary-600" />}
              </button>

              {/* High Contrast Toggle */}
              <button
                onClick={isHighContrast ? disableHighContrast : enableHighContrast}
                className={`
                  w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200
                  ${isHighContrast 
                    ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }
                  focus-visible
                `}
                aria-pressed={isHighContrast}
                aria-describedby="high-contrast-description"
              >
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900 dark:text-white">
                      High Contrast
                    </div>
                    <div id="high-contrast-description" className="text-sm text-gray-600 dark:text-gray-400">
                      Increase color contrast for better visibility
                    </div>
                  </div>
                </div>
                {isHighContrast && <Check className="w-5 h-5 text-primary-600" />}
              </button>
            </div>
          </section>

          {/* Font Size Section */}
          <section>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Text Size
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`
                    p-4 rounded-lg border-2 transition-all duration-200 text-center
                    ${fontSize === size 
                      ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }
                    focus-visible
                  `}
                  aria-pressed={fontSize === size}
                  aria-label={`Set font size to ${size}`}
                >
                  <Type 
                    className={`
                      mx-auto mb-2
                      ${size === 'small' ? 'w-4 h-4' : size === 'medium' ? 'w-5 h-5' : 'w-6 h-6'}
                    `} 
                  />
                  <div className="font-medium text-gray-900 dark:text-white capitalize">
                    {size}
                  </div>
                  {fontSize === size && (
                    <Check className="w-4 h-4 text-primary-600 mx-auto mt-1" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Audio Section */}
          <section>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Audio Feedback
            </h3>
            <button
              onClick={toggleSound}
              className={`
                w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200
                ${soundEnabled 
                  ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }
                focus-visible
              `}
              aria-pressed={soundEnabled}
              aria-describedby="sound-description"
            >
              <div className="flex items-center gap-3">
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                <div className="text-left">
                  <div className="font-medium text-gray-900 dark:text-white">
                    Sound Feedback
                  </div>
                  <div id="sound-description" className="text-sm text-gray-600 dark:text-gray-400">
                    Audio cues for interactions and announcements
                  </div>
                </div>
              </div>
              {soundEnabled && <Check className="w-5 h-5 text-primary-600" />}
            </button>
          </section>

          {/* Quick Actions */}
          <section>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              {/* Reset Settings */}
              <button
                onClick={resetSettings}
                className="w-full flex items-center justify-center gap-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors focus-visible"
                aria-describedby="reset-description"
              >
                <RotateCcw className="w-5 h-5" />
                <div className="text-left flex-1">
                  <div className="font-medium text-gray-900 dark:text-white">
                    Reset Settings
                  </div>
                  <div id="reset-description" className="text-sm text-gray-600 dark:text-gray-400">
                    Restore all accessibility settings to defaults
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* Keyboard Shortcuts Info */}
          <section>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Keyboard Shortcuts
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Skip to content:</span>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded font-mono">Tab</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Close dialogs:</span>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded font-mono">Esc</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Activate buttons:</span>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded font-mono">Enter</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Toggle play/pause:</span>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded font-mono">Space</kbd>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Settings are saved automatically and will persist across sessions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AccessibilityMenu;
