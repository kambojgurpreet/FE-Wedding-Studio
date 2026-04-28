# Wedding Studio Repository Policies

This document outlines repository-specific branching, deployment, and operational policies for the Wedding Studio project.

## Branching Strategy

### Overview
We use a modified Git Flow with these main branches:

- **`master`** (production) — Stable, deployed code. Protected branch.
- **`develop`** (staging) — Integration branch for features. Protected branch.
- **`feat/*`** (features) — Individual feature branches from `develop`
- **`fix/*`** (bug fixes) — Bug fix branches from `develop`
- **`hotfix/*`** (hotfixes) — Emergency fixes from `master` for production issues
- **`release/*`** (release prep) — Release branches from `develop`

### Branch Creation

**Feature Branch:**
```bash
git checkout develop
git pull origin develop
git checkout -b feat/feature-description
```

**Bug Fix:**
```bash
git checkout develop
git pull origin develop
git checkout -b fix/bug-description
```

**Hotfix (Production Emergency):**
```bash
git checkout master
git pull origin master
git checkout -b hotfix/issue-description
# After merge to master, also merge to develop
```

### Branch Naming Convention
- Lowercase, kebab-case: `feat/video-quality-selector`, `fix/auth-token-bug`
- Include issue number if applicable: `feat/video-generation-#456`
- Be descriptive but concise (max 50 chars): `feat/user-credit-system`

## Merge & Release Process

### Merging to `develop`
1. Create PR from feature branch → `develop`
2. Pass all CI checks (tests, linting, build)
3. At least 1 code review approval (or 2 for critical features)
4. All requested changes addressed
5. Merge with "Squash and merge" (keeps history clean)
6. Delete branch after merge

### Merging to `master` (Release)
1. Create release branch from `develop`: `release/v1.2.3`
2. Update version numbers in `package.json` (frontend) and `__init__.py` (backend)
3. Update CHANGELOG.md with release notes
4. Create PR: `release/v1.2.3` → `master`
5. Pass all CI checks
6. At least 2 approvals required (higher bar for production)
7. Merge with "Create a merge commit" (preserves release history)
8. Tag release: `git tag v1.2.3`
9. Merge `master` back to `develop` to keep in sync
10. Delete release branch

### Hotfix Process
For production emergencies only:
1. Create `hotfix/*` from `master`
2. Fix the issue with minimal changes
3. Create PR: `hotfix/*` → `master`
4. Pass CI, get 2 approvals
5. Merge to `master` with merge commit
6. Tag release: `git tag v1.2.3-hotfix.1`
7. Create PR: `master` → `develop` to backport fix
8. Delete hotfix branch

## Deployment Pipeline

### Environments

| Environment | Branch | Trigger | Approval | Duration |
|-------------|--------|---------|----------|----------|
| **Development** | Local | Manual | None | Continuous |
| **Staging** | `develop` | Auto on merge | None | Real-time |
| **Production** | `master` | Manual | 2+ approvals | Release schedule |

### Staging Deployment
- **Automatic** on successful merge to `develop`
- URL: `https://staging.wedding-studio.com`
- Database: Staging (separate from production)
- Seed data: Real-like test data
- Testing: Manual QA required before production approval

### Production Deployment
- **Manual** trigger after release tag created
- URL: `https://wedding-studio.com`
- Database: Production (encrypted backups before each deploy)
- Approval: Release lead + product owner
- Notification: Slack #deployments channel

### Deployment Steps
```bash
# Frontend
cd FE-Wedding-Studio
npm run build
npm run deploy:prod  # Configured in package.json

# Backend
cd BE-Wedding-Studio
pip install -r requirements.txt
alembic upgrade head
# Deploy to AWS/GCP (configured in CI/CD)

# Or use Docker (preferred)
docker-compose -f docker-compose.prod.yml up -d
```

### Rollback Procedure
If production deployment fails:
1. **Immediate rollback**: Revert tag and redeploy previous version
   ```bash
   git tag -d v1.2.3
   git push origin :refs/tags/v1.2.3
   # Deploy v1.2.2
   ```
2. **Post-incident**: Root cause analysis + PR with fix
3. **Re-release**: Once fix is verified on staging

## Code Review Standards

### Review Checklist
Every PR must be reviewed for:

**Code Quality:**
- [ ] Follows team guidelines (style, patterns, conventions)
- [ ] No code duplication
- [ ] Proper error handling
- [ ] No hardcoded values or secrets

**Testing:**
- [ ] Unit tests included and passing
- [ ] Integration tests if applicable
- [ ] 80%+ code coverage maintained
- [ ] Edge cases considered

**Security:**
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] No exposed secrets or API keys
- [ ] Proper authentication/authorization

**Performance:**
- [ ] No obvious performance regressions
- [ ] Database queries optimized (no N+1)
- [ ] Frontend bundle size impact acceptable
- [ ] Backend response times acceptable

**Documentation:**
- [ ] Code comments for complex logic
- [ ] README updated if needed
- [ ] API documentation updated (FastAPI docs)
- [ ] Migrations documented

### Review Assignment
- **Feature PRs**: 1 approval required (2 for critical features)
- **Bug fixes**: 1 approval required
- **Refactoring**: 1 approval required
- **Production hotfixes**: 2 approvals required
- **Documentation**: 1 approval or self-merge after review period

### Reviewer Expectations
- Review within 24 hours (target: 4 hours for production-ready)
- Be respectful and constructive
- Suggest improvements, don't demand perfection
- Approve once concerns are addressed
- Request changes only for critical issues

## Version Numbering

### Semantic Versioning
We follow SemVer: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes (rare in production)
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes

### Version Format
- Release: `v1.2.3` (tag: `v1.2.3`)
- Beta: `v1.2.3-beta.1` (tag: `v1.2.3-beta.1`)
- Hotfix: `v1.2.3-hotfix.1` (tag: `v1.2.3-hotfix.1`)

### Release Cadence
- **Features**: Weekly release (every Friday at 3 PM UTC)
- **Bug fixes**: As needed (deployed to staging immediately, included in next release)
- **Hotfixes**: Immediately to production
- **Major releases**: Monthly planning + release

## Continuous Integration (CI/CD)

### CI Checks (Required to Pass)
All PRs require passing CI before merge:

**Frontend:**
- ✅ Linting: `npm run lint`
- ✅ Type checking: `npm run build`
- ✅ Unit tests: `npm run test`
- ✅ Code coverage: 80%+ for critical paths

**Backend:**
- ✅ Linting: `ruff check backend/`
- ✅ Type checking: `mypy backend/` (optional)
- ✅ Unit tests: `pytest`
- ✅ Code coverage: 80%+ for critical paths

**Infrastructure:**
- ✅ Docker build: Both frontend and backend
- ✅ Docker Compose: Verify all services start
- ✅ Security scan: Container vulnerability check

### CI Configuration
- GitHub Actions workflows in `.github/workflows/`
- Runs on every push and PR
- Fails PR if any check fails
- Results visible in PR checks

## Environment Configuration

### Development
- **Database**: Local PostgreSQL or Docker container
- **Redis**: Local Redis or Docker container
- **Config**: `.env` file from template
- **Logging**: Debug level, console output
- **Features**: All features enabled

### Staging
- **Database**: Production-like, separate instance
- **Redis**: Shared with staging services
- **Config**: Environment variables from GitHub Secrets
- **Logging**: Info level, CloudWatch
- **Features**: All features enabled

### Production
- **Database**: Production PostgreSQL (encrypted, backups)
- **Redis**: Production Redis (cluster mode)
- **Config**: Environment variables from Secrets Manager
- **Logging**: Warning level, CloudWatch + Sentry
- **Features**: Feature flags for gradual rollout

## Incident Response

### Production Issue
1. **Alert**: Received via Slack #incidents
2. **Triage**: Assess severity (P1=critical, P2=urgent, P3=normal)
3. **Hotfix branch**: Create `hotfix/*` from `master`
4. **Quick fix**: Minimal changes to fix issue
5. **Testing**: Verify on staging first
6. **Deploy**: Fast-track to production
7. **Communication**: Keep team updated in Slack
8. **Post-mortem**: Root cause analysis within 24 hours

### Severity Levels
- **P1 (Critical)**: Complete service outage, data loss risk
  - Response time: 5 minutes
  - Resolution: ASAP
  - Communication: Real-time updates to stakeholders

- **P2 (Urgent)**: Major feature broken, severe user impact
  - Response time: 15 minutes
  - Resolution: Within 1 hour
  - Communication: Hourly updates

- **P3 (Normal)**: Minor feature issue, cosmetic problems
  - Response time: 1 hour
  - Resolution: Next release
  - Communication: Daily updates

## Access & Permissions

### Repository Access
- **All team**: Read/Write to own branches
- **Release lead**: Merge to `develop` and `master`
- **Production admin**: Deploy to production

### Secret Management
- **GitHub Secrets**: For CI/CD workflows
- **Environment-based config**: For application secrets
- **Rotation**: Every 90 days for API keys
- **Audit**: Track who accessed secrets when

## Monitoring & Observability

### Production Monitoring
- **Uptime**: Target 99.9% (30 seconds downtime/month)
- **Response time**: Target < 1s for 95th percentile
- **Error rate**: Alert if > 1% of requests fail
- **Database**: Monitor connection pool, query times

### Alerts
- Slack #alerts channel for all incidents
- Email for P1 incidents to on-call engineer
- PagerDuty integration for escalation

### Dashboards
- Grafana for metrics (response time, error rate, throughput)
- DataDog for logs and traces
- GitHub Actions for CI/CD status

## Policy Review & Updates

- **Quarterly**: Review effectiveness and update if needed
- **After incident**: Update based on lessons learned
- **Team feedback**: Adjust based on team experience
- **Version**: Track policy changes in CHANGELOG

---

**Last Updated**: April 2026
**Next Review**: July 2026
**Owner**: Engineering Lead
