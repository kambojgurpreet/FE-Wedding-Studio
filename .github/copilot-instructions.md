# Copilot Workspace Instructions

When the user asks to run frontend/backend servers for local development or demo:
- Run servers in the foreground (interactive terminal), not background mode.
- Keep logs visible in the terminal so the user can monitor startup/errors.
- Prefer one visible terminal per service (frontend and backend).
- Do not daemonize, nohup, or use detached/background execution unless the user explicitly asks.
- If a background server is already running, ask whether to stop it or keep it before starting another instance.
