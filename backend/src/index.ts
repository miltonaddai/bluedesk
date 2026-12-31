import express, { type ErrorRequestHandler } from "express";
import { auth } from "./auth.js";
import { invites, workspaces } from "./workspaces.js";

const PORT = Number(process.env.PORT) || 4008;
// Only this machine can reach the API unless HOST says otherwise.
const HOST = process.env.HOST ?? "127.0.0.1";
const app = express();
app.use(express.json());
app.use("/api/auth", auth);
app.use("/api/workspaces", workspaces);
app.use("/api/invites", invites);

// Seed data for the Sample Store. Accounts, workspaces and members live in SQLite (see db.ts).
const agents = [
  { id: "a1", name: "Maya Fake Chen", role: "Admin", team: "Support" },
  { id: "a2", name: "Daniel Fake Okafor", role: "Supervisor", team: "Support" },
  { id: "a3", name: "Priya Fake Nair", role: "Agent", team: "Billing" },
  { id: "a4", name: "Lucas Fake Meyer", role: "Agent", team: "Support" },
  { id: "a5", name: "Sofia Fake Alvarez", role: "Agent", team: "Social" },
  { id: "a6", name: "James Fake Whitfield", role: "Agent", team: "Billing" },
];

const tickets = [
  { id: "t1", number: 4820, customer: "Olivia Fake Bennett", subject: "Where is my order #AC-10420?", channel: "chat", status: "open", priority: "high", assigneeId: "a1", slaMinutes: 18 },
  { id: "t2", number: 4817, customer: "Kwame Fake Mensah", subject: "Bulk order invoice shows wrong VAT", channel: "email", status: "open", priority: "medium", assigneeId: "a3", slaMinutes: 95 },
  { id: "t3", number: 4814, customer: "Emma Fake Laurent", subject: "Return label not received", channel: "email", status: "pending", priority: "medium", assigneeId: "a1", slaMinutes: 240 },
  { id: "t4", number: 4811, customer: "Noah Fake Williams", subject: "Discount code SUMMER20 not working", channel: "whatsapp", status: "open", priority: "low", assigneeId: null, slaMinutes: 52 },
  { id: "t5", number: 4808, customer: "Aisha Fake Rahman", subject: "Damaged item on arrival", channel: "instagram", status: "open", priority: "urgent", assigneeId: "a5", slaMinutes: -12 },
  { id: "t6", number: 4805, customer: "Liam Fake O'Connor", subject: "How do I change my delivery address?", channel: "chat", status: "open", priority: "low", assigneeId: null, slaMinutes: 140 },
];

const customers = [
  { id: "c1", name: "Olivia Fake Bennett", email: "olivia.bennett@example.com", plan: "Pro", location: "San Francisco, US" },
  { id: "c2", name: "Kwame Fake Mensah", email: "kwame.mensah@example.com", plan: "Growth", location: "Accra, GH" },
  { id: "c3", name: "Emma Fake Laurent", email: "emma.laurent@example.com", plan: "Pro", location: "Paris, FR" },
  { id: "c4", name: "Noah Fake Williams", email: "noah.williams@example.com", plan: "Starter", location: "London, UK" },
];

const articles = [
  { id: "ar1", title: "How to track your order", category: "Orders & Shipping", status: "Published" },
  { id: "ar2", title: "Delivery times by country", category: "Orders & Shipping", status: "Published" },
  { id: "ar4", title: "How to start a return", category: "Returns & Refunds", status: "Published" },
  { id: "ar5", title: "When will I receive my refund?", category: "Returns & Refunds", status: "Published" },
];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bluedesk", tickets: tickets.length, time: new Date().toISOString() });
});

app.get("/api/tickets", (req, res) => {
  const status = String(req.query.status ?? "all");
  const items = status === "all" ? tickets : tickets.filter((t) => t.status === status);
  res.json({ items, total: items.length });
});

app.get("/api/tickets/:id", (req, res) => {
  const t = tickets.find((x) => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: "Ticket not found" });
  res.json(t);
});

app.get("/api/customers", (_req, res) => res.json({ items: customers, total: customers.length }));
app.get("/api/agents", (_req, res) => res.json({ items: agents }));
app.get("/api/articles", (_req, res) => res.json({ items: articles }));

app.get("/api/reports/summary", (_req, res) => {
  res.json({ firstResponse: "4m 12s", resolution: "3h 46m", csat: 94.2, volume: 1284 });
});

app.get("/api/widget/config", (_req, res) => {
  res.json({ workspace: "sample-store", color: "#2563eb", greeting: "Hi there 👋", position: "right", icon: "chat" });
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = typeof err?.status === "number" ? err.status : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong on the server." : "That request could not be read." });
};
app.use(onError);

app.listen(PORT, HOST, (err) => {
  if (err) throw err;
  console.log(`Bluedesk API listening on http://${HOST}:${PORT}`);
});
