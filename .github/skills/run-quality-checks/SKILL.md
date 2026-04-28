---
name: run-quality-checks
description: "Run linting, testing, and type checking for the frontend. Use when: verifying code quality, before committing, preparing for PR, fixing TypeScript errors, checking test coverage."
---

# Run Quality Checks (Frontend)

This skill runs all quality checks for the React frontend following Wedding Studio standards.

## Quick Start

Ask one of these:
- *"Run all quality checks on the frontend"*
- *"Check code quality and run tests"*
- *"Verify my code passes linting and type checking"*

## One Command: Full Quality Suite

```bash
cd FE-Wedding-Studio

# Run everything at once
npm run build && npm run test && npm run lint
```

## Individual Checks

### 1. Linting with ESLint

Check for code style issues:

```bash
cd FE-Wedding-Studio

# Check for issues
npm run lint

# Auto-fix fixable issues
npm run lint -- --fix

# Check specific file
npm run lint -- src/components/VideoWizard.tsx
```

**Common Lint Issues:**
- Unused variables
- Missing dependencies in hooks
- Console statements in production code
- Import order issues

### 2. Type Checking with TypeScript

Verify type annotations:

```bash
cd FE-Wedding-Studio

# Full build with type checking
npm run build

# Type check only
npx tsc --noEmit

# Check specific file
npx tsc --noEmit src/components/VideoWizard.tsx
```

**Common TypeScript Errors:**
- Missing type annotations
- Type mismatch in props
- `any` type usage
- Undefined properties

### 3. Unit Tests with Jest

Run all tests:

```bash
cd FE-Wedding-Studio

# Run all tests
npm run test

# Run tests in watch mode
npm run test -- --watch

# Run specific test file
npm run test -- VideoWizard.test.tsx

# Run tests matching pattern
npm run test -- --testNamePattern="should render"

# Generate coverage report
npm run test -- --coverage

# Stop after first failure
npm run test -- --bail

# Run only failed tests
npm run test -- --onlyChanged
```

### 4. Coverage Report

Check test coverage:

```bash
cd FE-Wedding-Studio

# Generate coverage report
npm run test -- --coverage

# View coverage by file
npm run test -- --coverage --verbose

# Coverage should be 80%+ on critical components
```

Target: **80%+ coverage** on critical paths

## Pre-Commit Workflow

Run these before committing:

```bash
cd FE-Wedding-Studio

# 1. Fix linting issues
npm run lint -- --fix

# 2. Build with type checking
npm run build

# 3. Run tests
npm run test

# 4. If all pass, ready to commit!
git add .
git commit -m "feat: add video quality selector UI"
```

## Pre-PR Checklist

Before creating a pull request:

```bash
cd FE-Wedding-Studio

# ✅ Build succeeds (catches TypeScript errors)
npm run build

# ✅ No linting issues
npm run lint

# ✅ All tests pass
npm run test

# ✅ Coverage is acceptable (80%+)
npm run test -- --coverage

# ✅ No console.logs left in production code
grep -r "console\." src/ --include="*.ts" --include="*.tsx" | grep -v "test"

# ✅ No TODO/FIXME comments without issue numbers
grep -r "TODO\|FIXME" src/ --include="*.ts" --include="*.tsx" | grep -v "#[0-9]"

# ✅ No commented-out code blocks
# (manual review)

# ✅ Component renders in Storybook (if using)
# npm run storybook

# ✅ Create PR with these passing!
```

## Fixing Common Issues

### Unused Variables
```typescript
// ❌ Before
import { useState, useEffect } from 'react';
import { unused } from '../utils';

const MyComponent = () => {
  const [count, setCount] = useState(0);
  const unusedVar = "test";
  
  return <div>{count}</div>;
};

// ✅ After
import { useState } from 'react';

const MyComponent = () => {
  const [count, setCount] = useState(0);
  return <div>{count}</div>;
};
```

**Fix:** `npm run lint -- --fix`

### Missing Types
```typescript
// ❌ Before
interface UserProps {
  name: string;
  age: any; // ❌ Never use any
}

const getUser = (id) => { // Missing type
  return api.get(`/users/${id}`);
};

// ✅ After
interface UserProps {
  name: string;
  age: number;
}

const getUser = (id: number): Promise<User> => {
  return api.get(`/users/${id}`);
};
```

**Fix:** `npm run build` to see errors

### Missing Hook Dependencies
```typescript
// ❌ Before
useEffect(() => {
  fetchData(userId);
}, []); // Missing userId dependency!

// ✅ After
useEffect(() => {
  fetchData(userId);
}, [userId]); // Dependency added
```

**Fix:** `npm run lint -- --fix`

### Test Coverage Too Low
```bash
# Find untested components
npm run test -- --coverage

# Focus on critical components first
npm run test -- VideoWizard.test.tsx --coverage
```

### Build Failures
```bash
# Get detailed error messages
npm run build

# Check for TypeScript errors specifically
npx tsc --noEmit

# Check imports and module resolution
npm run build -- --verbose
```

## CI/CD Integration

These checks run automatically in GitHub Actions:
- On every pull request
- On every push to develop/master
- Results visible in PR checks

### View CI Results
1. Go to GitHub PR
2. Scroll to "Checks" section
3. Click "Details" to see full logs

### Local Testing Before Push
```bash
# Test everything locally to avoid CI failures
cd FE-Wedding-Studio
npm run build && npm run test && npm run lint
```

## Troubleshooting

### npm run build fails

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Try building again
npm run build
```

### Tests won't run

```bash
# Make sure dependencies are installed
npm install

# Check Jest configuration in package.json
cat package.json | grep -A5 '"jest"'

# Try running tests directly
npx jest
```

### Type checking too strict

This is good! But if you need to relax types temporarily:

```typescript
// Use as last resort for legacy code
const value = someUnknownValue as any;

// Or type guard properly
if (typeof value === 'string') {
  // value is safely string here
}
```

### ESLint conflicts with Prettier

```bash
# Make sure both are configured
npm run lint -- --fix
npm run build

# Or use Prettier directly
npx prettier --write src/
```

## Performance Tips

### Speed Up Tests
```bash
# Run tests in watch mode during development
npm run test -- --watch

# Run only changed tests
npm run test -- --onlyChanged

# Run tests in parallel
npm run test -- --maxWorkers=4
```

### Speed Up Build
```bash
# Check what's slow
npm run build -- --verbose

# Use faster linter (if needed)
npm run lint
```

## Sample Output

### Successful Quality Checks
```
$ npm run build
> wedding-studio-fe@1.0.0 build
> react-scripts build

Creating an optimized production build...
✨ Compiled successfully!

$ npm run test
PASS  src/components/VideoWizard.test.tsx
  VideoWizard
    ✓ renders successfully
    ✓ handles quality selection
    ✓ shows error on API failure

$ npm run lint
✨ 0 problems (0 errors, 0 warnings)
```

### Failing Quality Checks
```
$ npm run build
error TS2322: Type 'string' is not assignable to type 'number'

$ npm run test
FAIL  src/components/VideoWizard.test.tsx
  ✕ should show loading state
  Expected true but got false

$ npm run lint
⚠ 2 warnings
  unused-variable: 'count' is assigned but never used
```

## Next Steps

1. ✅ Run all checks: `npm run build && npm run test && npm run lint`
2. ✅ Fix issues with: `npm run lint -- --fix && npm run build`
3. ✅ Re-run tests to verify
4. ✅ Commit with confidence
5. ✅ Create PR

## Reference

- [ESLint Documentation](https://eslint.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- Frontend Instructions: `.github/instructions/frontend.instructions.md`
