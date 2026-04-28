# Wedding Studio Skills Index

This directory contains reusable skills for common development tasks in the Wedding Studio project. Skills provide step-by-step guidance, templates, and best practices for recurring workflows.

## Available Skills

### Backend (Python/FastAPI)

#### [create-api-endpoint](../../../BE-Wedding-Studio/.github/skills/create-api-endpoint)
Create a new FastAPI endpoint following Wedding Studio conventions.

**Use when:**
- Adding a new API route
- Creating a REST endpoint
- Implementing new API functionality
- Connecting backend service to API

**What you'll get:**
- Pydantic schema template
- Service layer pattern
- FastAPI route handler
- Request/response models
- Unit tests example

**Time to complete:** 20-30 minutes

---

#### [create-database-migration](../../../BE-Wedding-Studio/.github/skills/create-database-migration)
Create or manage Alembic database migrations for schema changes.

**Use when:**
- Adding new database tables
- Modifying columns
- Creating indexes
- Making schema changes
- Preparing deployment migrations

**What you'll get:**
- Migration file template
- Upgrade and downgrade functions
- Best practices for data migrations
- Testing procedures
- Common migration patterns

**Time to complete:** 15-20 minutes

---

#### [run-quality-checks](../../../BE-Wedding-Studio/.github/skills/run-quality-checks)
Run all linting, testing, and type checking for the backend.

**Use when:**
- Verifying code quality
- Before committing
- Preparing for PR
- Fixing linting errors
- Checking test coverage

**What you'll get:**
- Pre-commit checklist
- Common issue fixes
- Individual check commands
- Coverage reporting
- CI/CD integration guide

**Time to complete:** 5-15 minutes

---

### Frontend (React/TypeScript)

#### [create-react-component](./create-react-component)
Create a new React component following Wedding Studio conventions.

**Use when:**
- Building UI components
- Creating forms
- Adding modals
- Implementing new features
- Organizing component structure

**What you'll get:**
- TypeScript type definitions
- Functional component template
- Custom hook pattern
- Jest test template
- Tailwind styling patterns

**Time to complete:** 20-30 minutes

---

#### [run-quality-checks](./run-quality-checks)
Run all linting, testing, and type checking for the frontend.

**Use when:**
- Verifying code quality
- Before committing
- Preparing for PR
- Fixing TypeScript errors
- Checking test coverage

**What you'll get:**
- Pre-commit checklist
- Common issue fixes
- Individual check commands
- Coverage reporting
- CI/CD integration guide

**Time to complete:** 5-15 minutes

---

## Quick Access

### I need to...

**Add a new API feature**
1. [create-api-endpoint](../../../BE-Wedding-Studio/.github/skills/create-api-endpoint) — Create the endpoint
2. [create-database-migration](../../../BE-Wedding-Studio/.github/skills/create-database-migration) — If you need schema changes
3. [run-quality-checks](../../../BE-Wedding-Studio/.github/skills/run-quality-checks) — Verify quality

**Add a new UI feature**
1. [create-react-component](./create-react-component) — Create the component
2. [run-quality-checks](./run-quality-checks) — Verify quality

**Prepare my code for PR**
1. Backend: [run-quality-checks](../../../BE-Wedding-Studio/.github/skills/run-quality-checks)
2. Frontend: [run-quality-checks](./run-quality-checks)

**Create a database change**
1. [create-database-migration](../../../BE-Wedding-Studio/.github/skills/create-database-migration)
2. [run-quality-checks](../../../BE-Wedding-Studio/.github/skills/run-quality-checks)

## How to Use Skills

### In VS Code

1. Open a chat with GitHub Copilot
2. Type `/` to see available slash commands (or just ask naturally)
3. Ask something like: *"Use the create-react-component skill to build a form"*
4. Follow the guided steps
5. Use provided templates and examples

### Natural Language

You don't need to explicitly invoke skills. Just ask naturally:

- *"Create a React component for user profile"*
- *"Add an API endpoint to fetch videos"*
- *"Create a database migration for credits table"*
- *"Run quality checks before I commit"*

The agent will automatically load the relevant skill and guide you through the process.

## Skill Anatomy

Each skill contains:
- **SKILL.md** — Main skill file with step-by-step guidance
- **Templates** — Code templates for quick start
- **Examples** — Complete working examples
- **Best practices** — Do's and don'ts
- **Troubleshooting** — Common issues and fixes
- **Next steps** — After completing the skill

## Contributing New Skills

Want to add a new skill? Create a new directory under `.github/skills/`:

```
.github/skills/
├── create-api-endpoint/
│   └── SKILL.md
├── create-react-component/
│   └── SKILL.md
└── my-new-skill/
    └── SKILL.md
```

Requirements for new skills:
1. Clear, descriptive name (kebab-case)
2. One SKILL.md file per skill
3. YAML frontmatter with `name` and `description`
4. Step-by-step guide
5. Code templates or examples
6. Best practices section
7. Troubleshooting guide

## Related Documentation

- **Team Guidelines**: `.github/instructions/`
  - `frontend.instructions.md` — Frontend conventions
  - `backend.instructions.md` — Backend conventions
  - `SHARED.instructions.md` — Git, Docker, collaboration
  
- **Policies**: `.github/POLICIES.md`
  - Branching strategy
  - Deployment pipeline
  - Code review standards
  - Release process

## Support

**Questions about a skill?**
1. Read the skill's SKILL.md file completely
2. Check the Troubleshooting section
3. See if your issue is in "Common Issues"
4. Ask in Slack #engineering

**Skill not working?**
1. Verify you're in the correct directory
2. Check that the skill file exists
3. Make sure the YAML frontmatter is valid
4. Try asking the agent directly

**Want to suggest a new skill?**
Create an issue or discussion with:
- Skill name and purpose
- When you'd use it
- What problems it solves
- Rough outline of the guide

---

**Last Updated:** April 2026
**Maintained by:** Engineering Team
