# Frontend Instructions

This directory contains team guidelines for Wedding Studio Frontend development.

## Files

- **`frontend.instructions.md`** — React/TypeScript component development, hooks, styling, forms, testing
- **`SHARED.instructions.md`** — Git workflow, Docker, collaboration, code review standards (shared with backend team)

## How to Use

These instructions are automatically loaded by GitHub Copilot and VS Code when you:
- Ask for help developing React components
- Need guidance on TypeScript patterns
- Have questions about styling or forms
- Want to review testing best practices
- Ask about Git workflow or code review

## Quick Reference

### Frontend Development
- Components: functional + hooks only (no classes)
- State: Context API for global, useState for local
- Styling: Tailwind CSS (no inline styles)
- Forms: React Hook Form with Pydantic validation
- Testing: Jest + React Testing Library

### Team Standards
- Branch naming: `feat/`, `fix/`, `refactor/`, `docs/`, `test/`
- Commits: Conventional format (`feat:`, `fix:`, etc.)
- PRs: 1+ review approval before merge
- Testing: 80%+ coverage on critical paths
- Linting: `npm run lint && npm run build`

### Getting Started
1. Clone the repo
2. `npm install`
3. Create `.env` file from `.env.example`
4. `npm start` for development
5. `npm test` to run tests
6. Create feature branch and make PR

## Questions?

- **API design**: See `SHARED.instructions.md` → Git Workflow section
- **React patterns**: See `frontend.instructions.md` → Component Development
- **Deployment**: See `SHARED.instructions.md` → Deployment Process
- **Need help?**: Slack the team or create a GitHub issue
