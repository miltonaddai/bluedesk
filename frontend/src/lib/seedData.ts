// Seed data for local development.

export type Channel = "chat" | "email" | "whatsapp" | "instagram";
export type Status = "open" | "pending" | "resolved";
export type Priority = "low" | "medium" | "high" | "urgent";

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Agent" | "Supervisor";
  initials: string;
  color: string;
  online: boolean;
  team: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  location: string;
  plan: "Free" | "Starter" | "Growth" | "Pro";
  since: string;
  tags: string[];
  lifetimeValue: number;
  lastSeen: string;
  color: string;
}

export interface Order {
  id: string;
  item: string;
  amount: number;
  status: "Delivered" | "In transit" | "Processing" | "Refunded";
  date: string;
}

export interface Message {
  id: string;
  kind: "customer" | "agent" | "note" | "system";
  author: string;
  body: string;
  time: string;
  attachments?: string[];
}

export interface Ticket {
  id: string;
  number: number;
  customerId: string;
  subject: string;
  channel: Channel;
  status: Status;
  priority: Priority;
  assigneeId: string | null;
  createdAt: string;
  updated: string;
  slaMinutes: number | null; // minutes until first-response / resolution SLA; negative = breached
  tags: string[];
  unread: boolean;
  messages: Message[];
}

export const ME = "a1";

export const agents: Agent[] = [
  { id: "a1", name: "Maya Fake Chen", email: "maya@samplestore.example", role: "Admin", initials: "MC", color: "#2563eb", online: true, team: "Support" },
  { id: "a2", name: "Daniel Fake Okafor", email: "daniel@samplestore.example", role: "Supervisor", initials: "DO", color: "#0f766e", online: true, team: "Support" },
  { id: "a3", name: "Priya Fake Nair", email: "priya@samplestore.example", role: "Agent", initials: "PN", color: "#b45309", online: true, team: "Billing" },
  { id: "a4", name: "Lucas Fake Meyer", email: "lucas@samplestore.example", role: "Agent", initials: "LM", color: "#0369a1", online: false, team: "Support" },
  { id: "a5", name: "Sofia Fake Alvarez", email: "sofia@samplestore.example", role: "Agent", initials: "SA", color: "#be123c", online: true, team: "Social" },
  { id: "a6", name: "James Fake Whitfield", email: "james@samplestore.example", role: "Agent", initials: "JW", color: "#475569", online: false, team: "Billing" },
];

const palette = ["#2563eb", "#0f766e", "#b45309", "#0369a1", "#be123c", "#475569", "#15803d", "#0e7490"];

const customerSeed: Array<[string, string, string, string, string, Customer["plan"], string, string[], number, string]> = [
  ["Olivia Fake Bennett", "olivia.bennett@example.com", "+1 (415) 555-0142", "Northwind Studio", "San Francisco, US", "Pro", "Mar 2024", ["VIP", "Repeat buyer"], 4820, "2 min ago"],
  ["Kwame Fake Mensah", "kwame.mensah@example.com", "+233 24 555 0198", "Mensah Logistics", "Accra, GH", "Growth", "Nov 2024", ["Wholesale"], 2310, "12 min ago"],
  ["Emma Fake Laurent", "emma.laurent@example.com", "+33 6 55 50 12 34", "Atelier Laurent", "Paris, FR", "Pro", "Jan 2023", ["VIP"], 7640, "1 h ago"],
  ["Noah Fake Williams", "noah.williams@example.com", "+44 7700 900123", "—", "London, UK", "Starter", "Jun 2025", [], 340, "3 h ago"],
  ["Aisha Fake Rahman", "aisha.rahman@example.com", "+971 50 555 0177", "Rahman Interiors", "Dubai, AE", "Growth", "Aug 2024", ["Wholesale"], 1980, "Yesterday"],
  ["Liam Fake O'Connor", "liam.oconnor@example.com", "+353 85 555 0166", "—", "Dublin, IE", "Free", "Sep 2025", [], 85, "Yesterday"],
  ["Sofia Fake Rossi", "sofia.rossi@example.com", "+39 333 555 0121", "Rossi Home", "Milan, IT", "Starter", "Feb 2025", ["Repeat buyer"], 920, "2 days ago"],
  ["Ethan Fake Park", "ethan.park@example.com", "+1 (212) 555-0188", "Park & Co", "New York, US", "Pro", "Jul 2023", ["VIP", "Enterprise"], 9120, "2 days ago"],
  ["Amara Fake Osei", "amara.osei@example.com", "+233 20 555 0134", "Osei Beauty", "Kumasi, GH", "Growth", "Apr 2025", [], 1450, "3 days ago"],
  ["Jonas Fake Schmidt", "jonas.schmidt@example.com", "+49 151 5555 0143", "Schmidt GmbH", "Berlin, DE", "Growth", "Oct 2024", [], 2760, "3 days ago"],
  ["Chloe Fake Martin", "chloe.martin@example.com", "+1 (647) 555-0155", "—", "Toronto, CA", "Starter", "Dec 2025", [], 210, "4 days ago"],
  ["Mateo Fake García", "mateo.garcia@example.com", "+34 612 555 019", "García Studio", "Madrid, ES", "Free", "Jan 2026", [], 60, "5 days ago"],
  ["Zara Fake Ahmed", "zara.ahmed@example.com", "+92 300 555 0112", "Ahmed Textiles", "Lahore, PK", "Growth", "May 2024", ["Wholesale"], 3120, "1 week ago"],
  ["Henry Fake Walker", "henry.walker@example.com", "+61 412 555 090", "—", "Sydney, AU", "Starter", "Mar 2025", [], 480, "1 week ago"],
  ["Fatima Fake Zahra", "fatima.zahra@example.com", "+212 661 555 043", "Zahra Decor", "Casablanca, MA", "Pro", "Sep 2023", ["VIP"], 5430, "2 weeks ago"],
  ["Lucas Fake Silva", "lucas.silva@example.com", "+55 11 9555 0176", "Silva Design", "São Paulo, BR", "Starter", "Jul 2025", [], 390, "2 weeks ago"],
];

export const customers: Customer[] = customerSeed.map((c, i) => ({
  id: `c${i + 1}`,
  name: c[0],
  email: c[1],
  phone: c[2],
  company: c[3],
  location: c[4],
  plan: c[5],
  since: c[6],
  tags: c[7],
  lifetimeValue: c[8],
  lastSeen: c[9],
  color: palette[i % palette.length],
}));

export const orders: Record<string, Order[]> = Object.fromEntries(
  customers.map((c, i) => [
    c.id,
    [
      { id: `#AC-${10420 - i * 7}`, item: i % 2 ? "Linen Throw Blanket ×2" : "Ceramic Table Lamp", amount: 64 + i * 11, status: i % 3 === 0 ? "In transit" : "Delivered", date: "Dec 22, 2026" },
      { id: `#AC-${10211 - i * 5}`, item: "Oak Side Table", amount: 189 + i * 4, status: i % 4 === 1 ? "Refunded" : "Delivered", date: "Nov 30, 2026" },
      { id: `#AC-${9980 - i * 3}`, item: "Wool Rug 160×230", amount: 240, status: "Delivered", date: "Oct 14, 2026" },
    ] as Order[],
  ]),
);

type Seed = [string, string, Channel, Status, Priority, string | null, string, number | null, string[], boolean, Array<[Message["kind"], string]>];

const seeds: Seed[] = [
  ["c1", "Where is my order #AC-10420?", "chat", "open", "high", "a1", "6m", 18, ["Shipping"], true, [
    ["customer", "Hi! I ordered the ceramic lamp last Tuesday and the tracking hasn't updated since Thursday. Can you check?"],
    ["agent", "Hi Olivia, thanks for reaching out! Let me pull up order #AC-10420 for you right away."],
    ["customer", "Thanks, I need it before the weekend for a client shoot."],
    ["note", "Carrier shows a delay at the regional hub. If there's no scan by tomorrow, offer express reship."],
  ]],
  ["c2", "Bulk order invoice shows wrong VAT", "email", "open", "medium", "a3", "14m", 95, ["Billing", "Wholesale"], true, [
    ["customer", "Hello, the invoice for our December bulk order (INV-2291) shows 20% VAT but we are VAT-exempt as an exporter. Could you reissue it?"],
    ["note", "Checked account — VAT exemption certificate uploaded in March. Forwarding to billing."],
  ]],
  ["c3", "Return label not received", "email", "pending", "medium", "a1", "32m", 240, ["Returns"], false, [
    ["customer", "Bonjour, I requested a return for the wool rug 3 days ago but haven't received the prepaid label yet."],
    ["agent", "Hi Emma, sorry about the delay! I've re-sent the label to your email — could you confirm once it arrives?"],
  ]],
  ["c4", "Discount code SUMMER20 not working", "whatsapp", "open", "low", null, "41m", 52, ["Promo"], true, [
    ["customer", "Hey, SUMMER20 says invalid at checkout 😕"],
  ]],
  ["c5", "Damaged item on arrival", "instagram", "open", "urgent", "a5", "48m", -12, ["Damaged", "Returns"], true, [
    ["customer", "The mirror arrived cracked. Sending a photo. I need a replacement ASAP."],
    ["agent", "So sorry to hear that, Aisha. Could you share the order number too?"],
    ["customer", "It's #AC-10385."],
  ]],
  ["c6", "How do I change my delivery address?", "chat", "open", "low", null, "1h", 140, ["Shipping"], false, [
    ["customer", "I just placed an order but typed my old address. Can it be changed?"],
  ]],
  ["c7", "Refund still not showing after 10 days", "email", "pending", "high", "a3", "1h", 30, ["Refunds", "Billing"], false, [
    ["customer", "I returned the side table and got the confirmation email, but the refund hasn't appeared on my card."],
    ["agent", "Hi Sofia, refunds can take 5–10 business days to show. I've asked our payments team to check and will update you today."],
    ["note", "Payments team ticket PAY-882 opened. Follow up by 5 PM."],
  ]],
  ["c8", "Enterprise plan: SSO setup help", "email", "open", "high", "a2", "2h", 75, ["Enterprise", "Account"], false, [
    ["customer", "We're rolling out SSO for our team. Can someone walk us through SAML configuration?"],
    ["agent", "Hi Ethan, happy to help. I've attached our SSO guide — would Thursday 10 AM ET work for a quick call?"],
  ]],
  ["c9", "Product question: is the rug washable?", "instagram", "resolved", "low", "a5", "2h", null, ["Pre-sales"], false, [
    ["customer", "Hi! Is the wool rug machine washable?"],
    ["agent", "Hi Amara! We recommend professional cleaning, but spot cleaning with mild soap works well. 😊"],
    ["customer", "Perfect, thank you!"],
  ]],
  ["c10", "Charged twice for one order", "whatsapp", "open", "urgent", "a1", "3h", -35, ["Billing", "Refunds"], false, [
    ["customer", "I was charged twice for order #AC-10357. Please refund the duplicate."],
    ["agent", "Hi Jonas, I'm sorry about that. I can see two charges and I'm escalating this to billing now."],
  ]],
  ["c11", "Can't log in to my account", "chat", "open", "medium", null, "3h", 22, ["Account"], true, [
    ["customer", "The password reset email never arrives. I've checked spam."],
  ]],
  ["c12", "Shipping to Spain — how long?", "chat", "resolved", "low", "a4", "4h", null, ["Shipping", "Pre-sales"], false, [
    ["customer", "How long does shipping to Madrid take?"],
    ["agent", "Hi Mateo! Standard shipping to Spain takes 4–6 business days, express 2–3."],
  ]],
  ["c13", "Wholesale pricing for 200 units", "email", "pending", "medium", "a2", "5h", 400, ["Wholesale", "Pre-sales"], false, [
    ["customer", "We'd like a quote for 200 linen throw blankets for our hotel chain."],
    ["agent", "Hi Zara, thanks for your interest! I'm preparing a tiered quote and will send it by tomorrow."],
  ]],
  ["c14", "Package marked delivered but missing", "whatsapp", "open", "high", "a4", "6h", 8, ["Shipping"], false, [
    ["customer", "Tracking says delivered but nothing is at my door or with neighbours."],
  ]],
  ["c15", "Thank you for the quick help!", "chat", "resolved", "low", "a1", "8h", null, [], false, [
    ["customer", "Just wanted to say thanks for sorting out my exchange so quickly."],
    ["agent", "That's so kind, Fatima — thank you! Have a lovely week."],
  ]],
  ["c16", "Gift card balance not applied", "email", "open", "medium", null, "9h", 60, ["Billing"], false, [
    ["customer", "I entered my gift card at checkout but the full amount was charged to my card."],
  ]],
  ["c1", "Exchange size for throw blanket", "chat", "resolved", "low", "a1", "1d", null, ["Returns"], false, [
    ["customer", "Can I exchange the blanket for a larger size?"],
    ["agent", "Of course! I've created an exchange and emailed you a label."],
  ]],
  ["c3", "Newsletter unsubscribe request", "email", "resolved", "low", "a6", "1d", null, ["Account"], false, [
    ["customer", "Please remove me from the marketing newsletter."],
    ["agent", "Done, Emma — you've been unsubscribed."],
  ]],
  ["c8", "API rate limit on order sync", "email", "pending", "high", "a2", "1d", 180, ["Enterprise", "Technical"], false, [
    ["customer", "Our order sync integration keeps hitting 429 errors since this morning."],
    ["agent", "Hi Ethan, we're looking into it with engineering and will follow up shortly."],
    ["note", "Engineering suspects a misconfigured batch job on the customer side. Waiting on logs."],
  ]],
  ["c5", "Do you ship to Saudi Arabia?", "instagram", "resolved", "low", "a5", "2d", null, ["Pre-sales"], false, [
    ["customer", "Do you deliver to Riyadh?"],
    ["agent", "Yes! Delivery to Saudi Arabia takes 5–8 business days."],
  ]],
  ["c7", "Warranty claim for lamp switch", "email", "open", "medium", "a4", "2d", 320, ["Warranty"], false, [
    ["customer", "The switch on my ceramic lamp stopped working after 3 months."],
  ]],
  ["c10", "Update payment method", "whatsapp", "resolved", "low", "a3", "2d", null, ["Billing"], false, [
    ["customer", "How can I update the card on file?"],
    ["agent", "Go to Account → Payment methods → Add card. Let me know if you get stuck!"],
  ]],
  ["c2", "Request for product catalogue PDF", "whatsapp", "open", "low", null, "3d", 600, ["Wholesale"], false, [
    ["customer", "Could you send the 2027 wholesale catalogue?"],
  ]],
  ["c14", "Cancel order #AC-10322", "chat", "resolved", "medium", "a4", "3d", null, ["Orders"], false, [
    ["customer", "Please cancel my order, I ordered by mistake."],
    ["agent", "Cancelled, Henry — you won't be charged."],
  ]],
];

function agentName(id: string | null) {
  return agents.find((a) => a.id === id)?.name ?? "Agent";
}

export const tickets: Ticket[] = seeds.map((s, i) => {
  const customer = customers.find((c) => c.id === s[0])!;
  const messages: Message[] = s[10].map((m, j) => ({
    id: `m${i}-${j}`,
    kind: m[0],
    author: m[0] === "customer" ? customer.name : m[0] === "note" ? agentName(s[5]) : agentName(s[5]),
    body: m[1],
    time: j === s[10].length - 1 ? s[6] + " ago" : `${s[6]} ago`,
  }));
  return {
    id: `t${i + 1}`,
    number: 4820 - i * 3,
    customerId: s[0],
    subject: s[1],
    channel: s[2],
    status: s[3],
    priority: s[4],
    assigneeId: s[5],
    createdAt: s[6] + " ago",
    updated: s[6],
    slaMinutes: s[7],
    tags: s[8],
    unread: s[9],
    messages,
  };
});

export const cannedResponses = [
  { id: "cr1", title: "Greeting", body: "Hi there! Thanks for reaching out to Sample Store support. How can I help you today?" },
  { id: "cr2", title: "Order status", body: "Thanks for checking in! I've looked up your order and it's currently in transit. I'll share the latest tracking link below." },
  { id: "cr3", title: "Return instructions", body: "You can start a return within 30 days of delivery. I've emailed you a prepaid return label — once we receive the item, refunds take 5–10 business days." },
  { id: "cr4", title: "Refund delay", body: "I'm sorry for the wait. Refunds can take up to 10 business days to appear depending on your bank. I've asked our payments team to confirm the status." },
  { id: "cr5", title: "Closing", body: "Is there anything else I can help you with? If not, I'll mark this conversation as resolved. Have a great day!" },
];

export interface Article {
  id: string;
  title: string;
  category: string;
  status: "Published" | "Draft";
  views: number;
  helpful: number;
  updated: string;
  author: string;
  body: string[];
}

export const kbCategories = [
  { id: "k1", name: "Orders & Shipping", description: "Tracking, delivery times, address changes", icon: "truck" },
  { id: "k2", name: "Returns & Refunds", description: "Return policy, labels, refund timing", icon: "rotate" },
  { id: "k3", name: "Payments & Billing", description: "Payment methods, invoices, gift cards", icon: "card" },
  { id: "k4", name: "Account & Login", description: "Passwords, profile, notifications", icon: "user" },
  { id: "k5", name: "Wholesale", description: "Bulk orders, quotes, catalogues", icon: "box" },
  { id: "k6", name: "Product Care", description: "Cleaning and warranty information", icon: "sparkles" },
];

export const articles: Article[] = [
  { id: "ar1", title: "How to track your order", category: "Orders & Shipping", status: "Published", views: 12840, helpful: 94, updated: "Dec 21, 2026", author: "Maya Fake Chen", body: ["Once your order ships, we'll email you a tracking link. You can also find it under Account → Orders.", "Tracking can take up to 24 hours to show movement after the label is created.", "If tracking hasn't updated for 3 business days, contact us and we'll open an investigation with the carrier."] },
  { id: "ar2", title: "Delivery times by country", category: "Orders & Shipping", status: "Published", views: 8210, helpful: 91, updated: "Dec 18, 2026", author: "Lucas Fake Meyer", body: ["Standard delivery within the US takes 3–5 business days. International standard delivery takes 5–10 business days.", "Express options are available at checkout for most destinations."] },
  { id: "ar3", title: "Changing your delivery address", category: "Orders & Shipping", status: "Published", views: 3980, helpful: 88, updated: "Dec 12, 2026", author: "Daniel Fake Okafor", body: ["If your order hasn't shipped yet, we can update the address. Send us a message with your order number and the new address."] },
  { id: "ar4", title: "How to start a return", category: "Returns & Refunds", status: "Published", views: 9650, helpful: 92, updated: "Dec 20, 2026", author: "Maya Fake Chen", body: ["Returns are accepted within 30 days of delivery. Items must be unused and in original packaging.", "Go to Account → Orders → Return items to generate a prepaid label."] },
  { id: "ar5", title: "When will I receive my refund?", category: "Returns & Refunds", status: "Published", views: 7420, helpful: 86, updated: "Dec 15, 2026", author: "Priya Fake Nair", body: ["Refunds are issued within 2 business days of us receiving your return. Your bank may take 5–10 business days to post it."] },
  { id: "ar6", title: "Using gift cards at checkout", category: "Payments & Billing", status: "Published", views: 2110, helpful: 90, updated: "Dec 9, 2026", author: "Priya Fake Nair", body: ["Enter your gift card code in the Gift card field at checkout. Any remaining balance stays on the card."] },
  { id: "ar7", title: "Downloading VAT invoices", category: "Payments & Billing", status: "Draft", views: 0, helpful: 0, updated: "Dec 27, 2026", author: "Priya Fake Nair", body: ["Invoices are available under Account → Orders → Download invoice."] },
  { id: "ar8", title: "Resetting your password", category: "Account & Login", status: "Published", views: 5330, helpful: 89, updated: "Dec 5, 2026", author: "Lucas Fake Meyer", body: ["Click Forgot password on the login page. If the email doesn't arrive within a few minutes, check your spam folder."] },
  { id: "ar9", title: "Requesting a wholesale quote", category: "Wholesale", status: "Published", views: 1870, helpful: 95, updated: "Nov 28, 2026", author: "Daniel Fake Okafor", body: ["Send us the products and quantities you need. Our wholesale team replies with tiered pricing within one business day."] },
  { id: "ar10", title: "Caring for wool rugs", category: "Product Care", status: "Published", views: 2640, helpful: 93, updated: "Nov 20, 2026", author: "Sofia Fake Alvarez", body: ["Vacuum regularly without a beater bar. Blot spills immediately and use professional cleaning for deep stains."] },
  { id: "ar11", title: "Warranty coverage", category: "Product Care", status: "Draft", views: 0, helpful: 0, updated: "Dec 28, 2026", author: "Sofia Fake Alvarez", body: ["Most products include a 12-month warranty against manufacturing defects."] },
];

export const reportKpis = {
  firstResponse: { value: "4m 12s", change: -18, good: true },
  resolution: { value: "3h 46m", change: -9, good: true },
  csat: { value: "94.2%", change: 1.6, good: true },
  volume: { value: "1,284", change: 7.4, good: false },
};

export const volumeSeries = [
  { day: "Mon", created: 182, resolved: 170 },
  { day: "Tue", created: 210, resolved: 198 },
  { day: "Wed", created: 196, resolved: 205 },
  { day: "Thu", created: 224, resolved: 212 },
  { day: "Fri", created: 188, resolved: 190 },
  { day: "Sat", created: 142, resolved: 130 },
  { day: "Sun", created: 142, resolved: 151 },
];

export const responseTrend = [6.1, 5.8, 5.2, 5.5, 4.9, 4.6, 4.8, 4.4, 4.1, 4.3, 3.9, 4.2, 4.0, 4.2];

export const channelBreakdown = [
  { channel: "Live chat", count: 512, pct: 40 },
  { channel: "Email", count: 398, pct: 31 },
  { channel: "WhatsApp", count: 244, pct: 19 },
  { channel: "Instagram", count: 130, pct: 10 },
];

export const agentPerformance = [
  { id: "a1", resolved: 212, frt: "3m 40s", csat: 96 },
  { id: "a2", resolved: 168, frt: "5m 02s", csat: 93 },
  { id: "a3", resolved: 187, frt: "4m 18s", csat: 95 },
  { id: "a4", resolved: 141, frt: "6m 11s", csat: 91 },
  { id: "a5", resolved: 176, frt: "2m 55s", csat: 97 },
  { id: "a6", resolved: 98, frt: "7m 24s", csat: 89 },
];

export const slaPolicies = [
  { id: "s1", name: "Urgent priority", applies: "Priority is Urgent", first: "15 min", resolution: "4 h", escalate: "Supervisor", active: true },
  { id: "s2", name: "VIP customers", applies: "Customer tag is VIP", first: "30 min", resolution: "8 h", escalate: "Maya Fake Chen", active: true },
  { id: "s3", name: "Default policy", applies: "All other tickets", first: "2 h", resolution: "24 h", escalate: "Team lead", active: true },
  { id: "s4", name: "Social channels", applies: "Channel is Instagram", first: "1 h", resolution: "12 h", escalate: "Social team", active: false },
];

export const businessHours = [
  { day: "Monday", open: "08:00", close: "20:00", closed: false },
  { day: "Tuesday", open: "08:00", close: "20:00", closed: false },
  { day: "Wednesday", open: "08:00", close: "20:00", closed: false },
  { day: "Thursday", open: "08:00", close: "20:00", closed: false },
  { day: "Friday", open: "08:00", close: "18:00", closed: false },
  { day: "Saturday", open: "10:00", close: "16:00", closed: false },
  { day: "Sunday", open: "—", close: "—", closed: true },
];

export const channels = [
  { id: "ch1", name: "Website chat widget", detail: "samplestore.example · 3 pages excluded", status: "Connected", kind: "chat" as Channel },
  { id: "ch2", name: "Email", detail: "support@samplestore.example", status: "Connected", kind: "email" as Channel },
  { id: "ch3", name: "WhatsApp Business", detail: "+1 (415) 555-0100", status: "Connected", kind: "whatsapp" as Channel },
  { id: "ch4", name: "Instagram Direct", detail: "@samplestore", status: "Needs attention", kind: "instagram" as Channel },
];
