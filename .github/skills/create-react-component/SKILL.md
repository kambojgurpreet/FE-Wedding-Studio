---
name: create-react-component
description: "Create a new React component following Wedding Studio conventions. Use when: building UI components, creating forms, adding modals, implementing new features, organizing component structure."
---

# Create React Component

This skill guides you through creating a new React component following Wedding Studio frontend conventions.

## Quick Start

Ask one of these:
- *"Create a VideoQualitySelector component"*
- *"Build a form component for user credits"*
- *"Create a modal for video preview"*

## Process

### 1. Plan Your Component

Answer these questions:
- **Purpose**: What does this component do? (form, display, modal, utility)
- **Props**: What data does it need?
- **State**: What local state does it manage?
- **Events**: What callbacks does it emit?
- **Styling**: What styles does it need?

### 2. Define TypeScript Types

Create types in `src/types/` or co-locate with component:

```typescript
// src/types/video.ts
export interface VideoQualitySelectorProps {
  selectedQuality: 'low' | 'medium' | 'high';
  onQualityChange: (quality: 'low' | 'medium' | 'high') => void;
  disabled?: boolean;
  className?: string;
}

export interface QualityOption {
  label: string;
  value: 'low' | 'medium' | 'high';
  resolution: string;
  estimatedTime: number;
}
```

### 3. Create Component File

Create the component with proper structure:

```typescript
// src/components/VideoQualitySelector.tsx
import React, { useCallback } from 'react';
import { VideoQualitySelectorProps, QualityOption } from '../types/video';

const qualityOptions: QualityOption[] = [
  { label: 'Low', value: 'low', resolution: '720p', estimatedTime: 30 },
  { label: 'Medium', value: 'medium', resolution: '1080p', estimatedTime: 60 },
  { label: 'High', value: 'high', resolution: '4K', estimatedTime: 120 },
];

export const VideoQualitySelector: React.FC<VideoQualitySelectorProps> = ({
  selectedQuality,
  onQualityChange,
  disabled = false,
  className = '',
}) => {
  const handleQualityChange = useCallback(
    (quality: 'low' | 'medium' | 'high') => {
      if (!disabled) {
        onQualityChange(quality);
      }
    },
    [disabled, onQualityChange]
  );

  return (
    <div className={`flex gap-3 ${className}`}>
      {qualityOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => handleQualityChange(option.value)}
          disabled={disabled}
          className={`
            px-4 py-2 rounded-lg font-medium transition-all
            ${selectedQuality === option.value
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          aria-pressed={selectedQuality === option.value}
        >
          <div className="font-semibold">{option.label}</div>
          <div className="text-sm opacity-75">
            {option.resolution} • {option.estimatedTime}s
          </div>
        </button>
      ))}
    </div>
  );
};

VideoQualitySelector.displayName = 'VideoQualitySelector';
```

### 4. Create Custom Hook (if needed)

For reusable logic, extract into a custom hook:

```typescript
// src/hooks/useVideoQuality.ts
import { useState, useCallback } from 'react';

export const useVideoQuality = (initialQuality: 'low' | 'medium' | 'high' = 'medium') => {
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>(initialQuality);

  const handleQualityChange = useCallback((newQuality: 'low' | 'medium' | 'high') => {
    setQuality(newQuality);
    // Optionally persist to localStorage or API
    localStorage.setItem('videoQuality', newQuality);
  }, []);

  return { quality, setQuality: handleQualityChange };
};
```

### 5. Write Tests

Create tests for your component:

```typescript
// src/components/VideoQualitySelector.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VideoQualitySelector } from './VideoQualitySelector';

describe('VideoQualitySelector', () => {
  it('renders all quality options', () => {
    const mockOnChange = jest.fn();
    render(
      <VideoQualitySelector
        selectedQuality="medium"
        onQualityChange={mockOnChange}
      />
    );

    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('calls onQualityChange when quality is selected', async () => {
    const mockOnChange = jest.fn();
    const user = userEvent.setup();

    render(
      <VideoQualitySelector
        selectedQuality="medium"
        onQualityChange={mockOnChange}
      />
    );

    const highButton = screen.getByText('High').closest('button');
    await user.click(highButton!);

    expect(mockOnChange).toHaveBeenCalledWith('high');
  });

  it('disables buttons when disabled prop is true', async () => {
    const mockOnChange = jest.fn();
    const user = userEvent.setup();

    render(
      <VideoQualitySelector
        selectedQuality="medium"
        onQualityChange={mockOnChange}
        disabled={true}
      />
    );

    const buttons = screen.getAllByRole('button');
    for (const button of buttons) {
      expect(button).toBeDisabled();
    }

    await user.click(buttons[0]);
    expect(mockOnChange).not.toHaveBeenCalled();
  });
});
```

### 6. Use in Parent Component

Integrate your component:

```typescript
// src/pages/VideoWizard.tsx
import React from 'react';
import { VideoQualitySelector } from '../components/VideoQualitySelector';
import { useVideoQuality } from '../hooks/useVideoQuality';

export const VideoWizard: React.FC = () => {
  const { quality, setQuality } = useVideoQuality('medium');

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Generate Video</h2>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Quality</label>
        <VideoQualitySelector
          selectedQuality={quality}
          onQualityChange={setQuality}
        />
      </div>
    </div>
  );
};
```

## Component Patterns

### Form Component

```typescript
interface ContactFormProps {
  onSubmit: (data: ContactFormData) => Promise<void>;
}

export const ContactForm: React.FC<ContactFormProps> = ({ onSubmit }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      await onSubmit(Object.fromEntries(formData) as ContactFormData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      {error && <div className="text-red-600">{error}</div>}
      <button disabled={isLoading} type="submit">
        {isLoading ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
};
```

### Modal Component

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        {children}
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Close
        </button>
      </div>
    </div>
  );
};
```

## Best Practices

✅ **Type Everything**: All props, state, and functions should be typed
✅ **Split Concerns**: Separate presentation from logic
✅ **Use Hooks**: Prefer custom hooks over complex component logic
✅ **Memoize**: Use `React.memo()` and `useCallback` for performance
✅ **Accessibility**: Add ARIA attributes, keyboard support
✅ **Error Handling**: Show meaningful error messages
✅ **Loading States**: Provide feedback during async operations
✅ **Testing**: Write tests for component behavior
✅ **Documentation**: Add JSDoc comments for props
✅ **Tailwind Only**: Use Tailwind classes, no inline styles

## File Organization

```
src/
├── components/
│   ├── VideoQualitySelector.tsx
│   ├── VideoQualitySelector.test.tsx
│   └── ...
├── hooks/
│   ├── useVideoQuality.ts
│   └── ...
├── types/
│   ├── video.ts
│   └── ...
└── ...
```

## Testing Checklist

- [ ] Component renders without errors
- [ ] All props work correctly
- [ ] User interactions trigger callbacks
- [ ] Error states display properly
- [ ] Loading states work
- [ ] Keyboard navigation works
- [ ] Accessibility attributes present
- [ ] TypeScript types correct

## Next Steps

1. ✅ Define component props and state
2. ✅ Create component file with TypeScript types
3. ✅ Add Tailwind styling
4. ✅ Create custom hook if needed
5. ✅ Write tests
6. ✅ Use in parent component
7. ✅ Test locally: `npm start`
8. ✅ Create PR for review

## Reference

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/)
- Frontend Instructions: `.github/instructions/frontend.instructions.md`
