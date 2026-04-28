---
name: wedding-studio-shared
description: "Shared team guidelines for Wedding Studio (Git, Docker, collaboration). Use when: working with version control, Docker setup, code review, deployment."
applyTo: ["**/Dockerfile", "**/docker-compose*.yml", "**/README.md"]
---

# Wedding Studio - Shared Team Guidelines

## Git Workflow & Collaboration

### Branch Naming Convention
- **Features**: `feat/description-in-kebab-case` (e.g., `feat/video-quality-selector`)
- **Bug fixes**: `fix/description-in-kebab-case` (e.g., `fix/auth-token-refresh-bug`)
- **Refactoring**: `refactor/description` (e.g., `refactor/service-layer-structure`)
- **Documentation**: `docs/description` (e.g., `docs/api-endpoint-guide`)
- **Testing**: `test/description` (e.g., `test/payment-service-coverage`)

### Commit Message Format
Use **Conventional Commits** for all commits:
```
<type>: <subject>

<body (optional)>

<footer (optional)>
```

**Types:**
- `feat:` New feature
- `fix:` Bug fix
- `refactor:` Code restructuring (no feature change)
- `test:` Test additions/changes
- `docs:` Documentation updates
- `perf:` Performance improvements
- `chore:` Dependencies, build scripts
- `ci:` CI/CD configuration

**Example:**
```
feat: add video quality selector to generation wizard

- Added quality option to VideoGenerateRequest schema
- Integrated with AI generation service
- Updated UI wizard form with quality picker
- Added tests for quality validation

Closes #456
```

### Pull Request Standards

**Before Opening PR:**
- ✅ Branch is up-to-date with main/master
- ✅ All tests pass locally
- ✅ Code follows team guidelines
- ✅ Commits are well-organized and descriptive
- ✅ No debugging code or console.logs left in
- ✅ Documentation is updated if needed

**PR Title & Description:**
- Title: Concise, follows conventional commit format
- Description template:
  ```markdown
  ## What
  Brief description of changes
  
  ## Why
  Why these changes were necessary (problem/issue)
  
  ## How
  How the solution works
  
  ## Testing
  How to test the changes locally
  
  ## Screenshots (if UI changes)
  Add before/after screenshots
  
  ## Related Issues
  Closes #123
  ```

**Code Review Process:**
1. Assign 1-2 reviewers (at least one must be experienced with the area)
2. All requested changes must be addressed
3. Minimum 1 approval required before merging
4. Keep discussion respectful and constructive
5. Use "approve and squash" to merge (keep history clean)

### Resolving Conflicts
- Pull main/master and rebase: `git rebase origin/main`
- Resolve conflicts manually and test
- Don't merge main into your branch without reviewing changes
- Force-push only to your own branches: `git push --force-with-lease`

## Docker & DevOps

### Development Environment
```bash
# Start entire stack
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop everything
docker-compose down

# Clean up (remove volumes)
docker-compose down -v
```

### Building Images Locally
```bash
# Frontend
docker build -f Dockerfile -t wedding-studio-fe:latest .

# Backend
docker build -f backend/Dockerfile -t wedding-studio-be:latest .
```

### Environment Configuration
- Create `.env` file from `.env.example` (should be in repo)
- Never commit `.env` files with secrets
- Use environment variables for: database URLs, API keys, feature flags
- Different `.env` for development, staging, production

### Database Migrations
- Migrations run automatically on container startup (via entrypoint)
- Before deploying to production, test migrations locally
- Always review migration files before approving PR
- Rollback procedure: documented in README or wiki

## Code Quality & Standards

### Linting & Formatting

**Frontend:**
```bash
npm run lint          # Check for linting issues
npm run lint:fix      # Auto-fix linting issues
npm run format        # Format with Prettier
npm run build         # TypeScript check + build
```

**Backend:**
```bash
ruff check backend/   # Lint with Ruff
black backend/        # Format with Black
mypy backend/         # Type checking (optional)
```

### Testing Requirements
- **Frontend**: Jest + React Testing Library
  ```bash
  npm run test          # Run all tests
  npm run test:watch    # Watch mode
  npm run test:coverage # Coverage report
  ```

- **Backend**: pytest
  ```bash
  pytest                # Run all tests
  pytest --watch        # Watch mode
  pytest --cov         # Coverage report
  ```

- Aim for **80%+ code coverage** on critical paths
- Tests must pass before PR can be merged

### Documentation
- Keep READMEs updated with setup instructions
- Document API endpoints (FastAPI auto-generates Swagger at `/docs`)
- Add architecture diagrams for complex systems
- Document environment variables and configuration
- Include troubleshooting section in README

## Security Best Practices

### Secret Management
- **NEVER commit** `.env` files with secrets
- Use environment variables for all secrets
- Use GitHub Secrets for CI/CD workflows
- Rotate secrets periodically
- Use `.env.example` to document required variables (without values)

### Code Security
- **SQL Injection**: Use parameterized queries (ORM handles this)
- **CORS**: Configure to allow only trusted origins
- **Rate Limiting**: Implement on all public APIs
- **Input Validation**: Never trust user input — validate and sanitize
- **Password Security**: Hash with bcrypt, validate strength
- **Dependencies**: Keep dependencies up-to-date, audit for vulnerabilities

### Deployment Security
- Use HTTPS/TLS in production
- Don't run containers as root
- Regularly scan Docker images for vulnerabilities
- Use secrets management tools for production (AWS Secrets Manager, HashiCorp Vault)

## Performance & Monitoring

### Frontend Monitoring
- Track Core Web Vitals: Largest Contentful Paint, First Input Delay, Cumulative Layout Shift
- Monitor error rates and exceptions
- Use Lighthouse for performance audits (target: 90+)

### Backend Monitoring
- Log request duration and latency
- Monitor error rates by endpoint
- Track database query performance
- Alert on high response times (>1s) or error rates (>5%)

## Deployment Process

### Staging Deployment
1. Create PR with feature/fix
2. Pass all checks (tests, lint, build)
3. Code review approval
4. Merge to `develop` branch
5. Automated deployment to staging
6. Manual testing on staging
7. Approved for production

### Production Deployment
1. Create release branch: `release/v1.2.3`
2. Update version numbers and changelog
3. Create PR to `main`
4. Code review and approval
5. Merge with "Squash and merge"
6. Tag release: `git tag v1.2.3`
7. Automated build and deploy to production
8. Monitor for errors

## Communication & Support

### Getting Help
- **Documentation**: Check README, API docs, architecture guide
- **Code examples**: Look at existing similar code
- **Team**: Ping in Slack for quick questions
- **Issues**: Create GitHub issue for bugs, feature requests
- **Discussions**: Use GitHub Discussions for design decisions

### Escalation Path
- Quick question → Slack
- Code review → GitHub PR comments
- Design decision → GitHub Discussion
- Production incident → Incident channel + war room

## Onboarding Checklist

New team member setup:
- [ ] Clone both FE and BE repositories
- [ ] Create `.env` files from templates
- [ ] Run `docker-compose up` and verify services start
- [ ] Run `npm install` (frontend) and `pip install -r requirements.txt` (backend)
- [ ] Run tests locally to ensure everything works
- [ ] Read this file and relevant component guidelines
- [ ] Check out a feature branch and make a test commit
- [ ] Create draft PR to verify CI/CD pipeline
- [ ] Ask team for code review feedback

## Frequently Asked Questions

**Q: What if I accidentally commit to main?**
A: Revert the commit: `git revert <commit-hash>`, create PR for the revert

**Q: How do I update my branch with latest main?**
A: `git fetch origin` then `git rebase origin/main` (cleaner than merge)

**Q: What if tests pass locally but fail in CI?**
A: Check CI logs for environment differences (OS, Node version, Python version). Often cache-related.

**Q: Can I force-push to main/develop?**
A: **NO** — never force-push to shared branches. Only force-push to your feature branch if necessary.

**Q: How do I revert a merged PR?**
A: Create new PR with `git revert <commit-hash>` of the merge commit
