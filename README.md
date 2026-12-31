# Bluedesk

Bluedesk is a customer support platform for online businesses. Businesses embed a help widget on their website, and support agents handle every conversation (live chat, email, WhatsApp and Instagram) from one shared inbox, with SLAs, a knowledge base and reporting built in.

## Status

In active development. The agent dashboard, widget and marketing site are in place and run on local seed data. Not yet implemented: authentication, a database, live channel integrations and saved settings.

## Stack

- npm workspaces monorepo: `frontend/` and `backend/`
- Frontend: Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (`components.json`, Radix primitives), lucide-react, react-router, **Motion** (`motion/react`) for animations
- Backend: Express + TypeScript, JSON API on port **4008**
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
| `/` | Marketing landing (full width): floating navbar, hero with live widget preview, illustrated feature cards, scroll-driven conversation waterfall, "Open dashboard" CTA |
| `/app/inbox` | Agent inbox: views/filters pane (All, Mine, Unassigned, Open, Pending, Resolved, Chat, Email, WhatsApp, Instagram), ticket list with channel, priority, SLA timer, status and assignee, conversation thread with reply / internal note composer, canned responses, attachments, and a customer details sidebar (contact, tags, orders, past tickets) |
| `/app/tickets` | Dense sortable/filterable tickets table with bulk select and bulk actions (cards on mobile) |
| `/app/customers` | Customer list with search and plan filter |
| `/app/customers/:id` | Customer profile: tickets, orders, notes |
| `/app/knowledge` | Knowledge base categories and article list |
| `/app/knowledge/:id` | Article editor with write/preview, category, publish toggle |
| `/app/reports` | KPI cards (first response, resolution, CSAT, volume), volume chart, channel breakdown, trend, agent performance |
| `/app/widget` | Widget builder: brand colour presets, greeting, position, launcher icon, pre-chat fields, live preview, copyable embed snippet |
| `/app/settings` | Team members, channels, SLA policies, business hours |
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

Vite proxies `/api` to `http://localhost:4008`. Set `PORT` to change the backend port. The frontend does not call the API yet, so it can be run on its own.

## Backend API

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Service status |
| `GET /api/tickets?status=all\|open\|pending\|resolved` | Ticket list |
| `GET /api/tickets/:id` | Single ticket |
| `GET /api/customers` | Customers |
| `GET /api/agents` | Team members |
| `GET /api/articles` | Knowledge base articles |
| `GET /api/reports/summary` | KPI summary |
| `GET /api/widget/config` | Widget configuration |

## License

MIT. See [LICENSE](LICENSE).
