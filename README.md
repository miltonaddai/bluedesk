# Bluedesk

Bluedesk is a customer support platform for online businesses. Businesses embed a help widget on their website, and support agents handle every conversation (live chat, email, WhatsApp and Instagram) from one shared inbox, with SLAs, a knowledge base and reporting built in.

## Status

In active development. Accounts, workspaces, team invites and roles are stored in SQLite. New workspaces start empty; the built-in Sample Store shows the dashboard with sample tickets, customers and reports. Not yet implemented: storing tickets, customers, articles and settings, live channel integrations, outgoing email (invite links are shared by hand) and password reset.

## Stack

- npm workspaces monorepo: `frontend/` and `backend/`
- Frontend: Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (`components.json`, Radix primitives), lucide-react, react-router, **Motion** (`motion/react`) for animations
- Backend: Express + TypeScript, JSON API on port **4008**
- Database: SQLite through Node's built-in `node:sqlite` (Node 24+), created on first start
- Fonts: Manrope Variable (UI and headings), JetBrains Mono Variable (code snippets)

## Design

- Full-screen SaaS layout, light mode by default with a dark mode toggle
- Blue primary (`#2563EB`) with slate neutrals, navy app sidebar, white 16px-radius panels on a tinted canvas; no purple/violet/indigo
- Status colours: open = sky, pending = amber, resolved = green; internal notes are yellow-tinted
- Responsive from 390px to 1440px+: sidebar becomes a slide-in drawer below 1024px; the inbox goes from three panes to list → conversation navigation on phones
- Animations (150–300ms): route transitions, drawer/sheet slide-ins, ticket list and chat message enter/exit, widget open/close and launcher icon swap, hover/tap micro-interactions. All respect `prefers-reduced-motion` via `MotionConfig reducedMotion="user"`.

## Pages

| Route | Screen |
| --- | --- |
| `/` | Marketing landing (full width): floating navbar, hero with live widget preview, illustrated feature cards, scroll-driven conversation waterfall, "Get started" CTA |
| `/signup`, `/login` | Create an account or sign in |
| `/invite/:token` | Join a workspace from an invite link |
| `/onboarding` | Create a workspace: name, website, channels |
| `/app/inbox` | Agent inbox: views/filters pane (All, Mine, Unassigned, Open, Pending, Resolved, Chat, Email, WhatsApp, Instagram), ticket list with channel, priority, SLA timer, status and assignee, conversation thread with reply / internal note composer, canned responses, attachments, and a customer details sidebar (contact, tags, orders, past tickets) |
| `/app/tickets` | Dense sortable/filterable tickets table with bulk select and bulk actions (cards on mobile) |
| `/app/customers` | Customer list with search and plan filter |
| `/app/customers/:id` | Customer profile: tickets, orders, notes |
| `/app/knowledge` | Knowledge base categories and article list |
| `/app/knowledge/:id` | Article editor with write/preview, category, publish toggle |
| `/app/reports` | KPI cards (first response, resolution, CSAT, volume), volume chart, channel breakdown, trend, agent performance |
| `/app/widget` | Widget builder: brand colour presets, greeting, position, launcher icon, pre-chat fields, live preview, copyable embed snippet |
| `/app/settings` | Team members (invite, change role, remove), channels, SLA policies, business hours |
| `/demo` | Example storefront running the live customer widget (home + article search, chat, leave-a-message form) |

## Run

```bash
npm install
npm run dev            # frontend on http://localhost:5173, backend on http://localhost:4008
npm run dev:frontend
npm run dev:backend
npm run build          # builds frontend (dist/) and backend (dist/)
npm run start          # runs the built backend
```

Vite proxies `/api` to `http://localhost:4008`. The marketing site and `/demo` work without the backend; everything else needs it.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4008` | Backend port |
| `HOST` | `127.0.0.1` | Address the backend listens on |
| `DATABASE_PATH` | `backend/data/bluedesk.db` | SQLite file |
| `NODE_ENV` | | Set to `production` to send the session cookie over HTTPS only |

## Accounts and roles

Passwords are hashed with scrypt. Sessions last 30 days in an HTTP-only cookie. Invite links work once, for the invited email only, and expire after 7 days.

| Role | Access |
| --- | --- |
| Admin | Everything, including inviting and removing people and changing roles. A workspace always keeps at least one |
| Supervisor, Agent | Everything except managing the team |

## Backend API

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Service status |
| `POST /api/auth/signup`, `/login`, `/logout` | Create an account, sign in, sign out |
| `GET /api/auth/me` | Signed-in account, or `null` |
| `GET /api/workspaces` | Your workspaces and the Sample Store |
| `POST /api/workspaces` | Create a workspace |
| `POST /api/workspaces/:id/invites` | Invite someone (admins) |
| `DELETE /api/workspaces/:id/invites/:inviteId` | Cancel an invite (admins) |
| `PATCH /api/workspaces/:id/members/:userId` | Change a role (admins) |
| `DELETE /api/workspaces/:id/members/:userId` | Remove someone (admins) or leave |
| `GET /api/invites/:token`, `POST /api/invites/:token/accept` | View and accept an invite |
| `GET /api/tickets?status=all\|open\|pending\|resolved` | Ticket list |
| `GET /api/tickets/:id` | Single ticket |
| `GET /api/customers` | Customers |
| `GET /api/agents` | Team members |
| `GET /api/articles` | Knowledge base articles |
| `GET /api/reports/summary` | KPI summary |
| `GET /api/widget/config` | Widget configuration |

## License

MIT. See [LICENSE](LICENSE).
