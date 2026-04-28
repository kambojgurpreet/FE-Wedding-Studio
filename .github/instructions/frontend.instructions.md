---
name: frontend-team-guidelines
description: "Team guidelines for Frontend (React 19 + TypeScript). Use when: creating React components, writing hooks, styling with Tailwind, handling state, integrating APIs."
applyTo: ["src/**/*.{ts,tsx}"]
---

# Wedding Studio Frontend - Team Guidelines

## Component Development

### Structure & Naming
- **Functional components only** — no class components
- Use **PascalCase** for component files: `VideoWizard.tsx`, `AssetGallery.tsx`
- Use **camelCase** for hooks: `useAuth.ts`, `useAssetValidation.ts`
- Co-locate related files: component + hook + styles in same feature folder

### Type Safety
- **Strict TypeScript**: All props must have explicit types
- Define component props as interfaces: `interface VideoWizardProps { ... }`
- Never use `any` — use `unknown` with type guards if necessary
- Export types from component files so consumers can import them

### State Management
- Use **Context API** for global state (auth, UI theme, notifications)
- Keep component state local with `useState`
- Use `useCallback` to memoize event handlers
- Use `useMemo` to memoize expensive computations

### Custom Hooks
- Create reusable logic as custom hooks in `src/hooks/`
- Follow the naming convention: `useFeatureName.ts`
- Export hook directly from file
- Document hook parameters and return value in JSDoc

### Error Handling
- Always wrap API calls in try-catch
- Show user-friendly error messages (via toast/notification)
- Log errors with context for debugging
- Handle loading and error states in UI

## API Integration

### Axios Service Layer
- Define API functions in `src/services/`
- Export typed API functions, not raw axios calls
- Use centralized Axios instance with interceptors
- Example:
  ```typescript
  // services/videoService.ts
  export async function generateVideo(params: GenerateVideoRequest): Promise<Video> {
    const response = await api.post('/api/v1/videos/generate', params);
    return response.data;
  }
  ```

### Error Responses
- Handle auth errors (401) → redirect to login
- Handle validation errors (400) → show form errors
- Handle server errors (500) → show generic "something went wrong" message
- Log all errors for monitoring

## Styling & UI

### Tailwind CSS
- Use **Tailwind classes** for all styling — no inline styles
- Follow mobile-first approach: `sm:`, `md:`, `lg:` breakpoints
- Create reusable component classes in `tailwind.config.js` if needed
- Use semantic color names from config: `text-primary`, `bg-success`, etc.

### Component Library
- Use **Lucide React** for all icons
- Use **Recharts** for charts and graphs
- Keep consistent spacing: use Tailwind's spacing scale

## Form Handling

### React Hook Form
- Use RHF for forms with validation rules
- Validate on blur for better UX
- Show inline validation errors below fields
- Disable submit button during submission

### Validation
- Validate at field level (blur) and form level (submit)
- Show error messages close to the invalid field
- Use clear, user-friendly error text
- Server-side validation is authoritative — trust it

## Performance

### Code Splitting
- Lazy-load route components with React.lazy() + Suspense
- Split large feature components into smaller pieces
- Lazy-load modals and heavy components

### Optimization
- Use `React.memo()` for expensive components
- Debounce search/filter inputs (500ms)
- Lazy-load images in galleries: `<img loading="lazy" />`
- Use Lighthouse metrics to guide optimization

### Monitoring
- Track Core Web Vitals via `reportWebVitals()`
- Monitor error rates and API latencies
- Profile components in React DevTools

## Testing

### Jest + React Testing Library
- Test component behavior and user interactions
- Don't test implementation details
- Mock API responses with MSW or jest.mock()
- Cover happy path, error cases, and edge cases
- Aim for 80%+ coverage on critical components

### Test File Structure
- Keep tests adjacent to components: `Component.tsx` + `Component.test.tsx`
- Use descriptive test names: `should show error message when API fails`
- Use data-testid for querying elements

## Code Review & PR Standards

### Before Submitting PR
- ✅ All tests pass: `npm run test`
- ✅ No TypeScript errors: `npm run build`
- ✅ Lint passes: `npm run lint`
- ✅ Components are responsive (test on mobile)
- ✅ Error states are handled
- ✅ Accessibility: proper labels, ARIA attributes

### PR Description
- Explain **why** changes were made, not just **what**
- Include screenshots/GIFs for UI changes
- Reference related issues: `Closes #123`
- Mention any breaking changes or new dependencies

### Code Review Checklist
- [ ] Code follows TypeScript and React best practices
- [ ] Tests are included and passing
- [ ] No console errors or warnings
- [ ] Performance is acceptable (check Lighthouse)
- [ ] UI is responsive across devices
- [ ] Accessibility is considered

## Git Workflow

### Branch Naming
- Feature: `feat/video-generation-ui`
- Bug fix: `fix/upload-validation-error`
- Refactor: `refactor/component-structure`

### Commit Messages
- Use conventional commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`
- Be descriptive: `feat: add video quality selector to wizard`
- Keep commits focused and logical

### Pull Requests
- Create PR early — use draft status if incomplete
- Keep PR scope focused (avoid mixing unrelated changes)
- Rebase before merging to keep history clean

## Getting Help

- **Questions on patterns?** Check existing components in `src/components/`
- **Need a type?** Look in `src/types/`
- **API question?** Check `src/services/`
- **Stuck?** Ping the team or create a discussion issue
