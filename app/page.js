"use client";
import { useState, useEffect, useRef } from "react";

const C = {
  forest: "#0A2E1A", pine: "#003D29", emerald: "#005C3E",
  sage: "#43B02A", lime: "#7ED321", mist: "#E8F5E9",
  foam: "#F0FAF0", cream: "#FAFDF8", ink: "#0D1F14",
  slate: "#4A5E52", silver: "#8FA896", border: "#D4E8D4",
  accent: "#FF6B35", gold: "#F4A024", blue: "#2196F3", red: "#E53935",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MEALS = ["Breakfast", "Lunch", "Dinner"];

const INITIAL_MEAL_PLAN = {
  Mon: { Breakfast: "Greek Yogurt Parfait", Lunch: "Grilled Chicken Salad", Dinner: "Salmon with Asparagus" },
  Tue: { Breakfast: "Avocado Toast", Lunch: "Lentil Soup", Dinner: "Chicken Stir Fry" },
  Wed: { Breakfast: "Oatmeal with Berries", Lunch: "Turkey Wrap", Dinner: "Pasta Primavera" },
  Thu: { Breakfast: "Smoothie Bowl", Lunch: "Buddha Bowl", Dinner: "Beef Tacos" },
  Fri: { Breakfast: "Eggs Benedict", Lunch: "Caesar Salad", Dinner: "Pizza Night" },
  Sat: { Breakfast: "Pancakes", Lunch: "BLT Sandwich", Dinner: "BBQ Salmon" },
  Sun: { Breakfast: "French Toast", Lunch: "Minestrone Soup", Dinner: "Roast Chicken" },
};

const CART_ITEMS = [
  { id: 1, name: "Organic Chicken Breast", qty: 2, unit: "lb", price: 8.99, store: "Whole Foods", img: "🍗", category: "Protein", alt: { name: "Chicken Thighs", price: 5.49, savings: 3.50 } },
  { id: 2, name: "Atlantic Salmon Fillet", qty: 1, unit: "lb", price: 12.99, store: "Safeway", img: "🐟", category: "Protein", alt: null },
  { id: 3, name: "Baby Spinach", qty: 1, unit: "bag", price: 4.49, store: "Whole Foods", img: "🥬", category: "Produce", alt: { name: "Arugula Mix", price: 3.99, savings: 0.50 } },
  { id: 4, name: "Avocados (3-pack)", qty: 1, unit: "pack", price: 5.99, store: "Safeway", img: "🥑", category: "Produce", alt: null },
  { id: 5, name: "Greek Yogurt (32oz)", qty: 2, unit: "ct", price: 7.49, store: "Costco", img: "🫙", category: "Dairy", alt: { name: "Siggi's Yogurt", price: 6.99, savings: 1.00 } },
  { id: 6, name: "Sourdough Bread", qty: 1, unit: "loaf", price: 6.99, store: "Whole Foods", img: "🍞", category: "Bakery", alt: null },
  { id: 7, name: "Cherry Tomatoes", qty: 1, unit: "pint", price: 3.49, store: "Safeway", img: "🍅", category: "Produce", alt: null },
  { id: 8, name: "Olive Oil (16oz)", qty: 1, unit: "bottle", price: 9.99, store: "Whole Foods", img: "🫒", category: "Pantry", alt: { name: "Canola Oil", price: 4.99, savings: 5.00 } },
];

const STORES = [
  { name: "Whole Foods", logo: "🌿", eta: "45 min", subtotal: 38.47, tip: "Best organic selection" },
  { name: "Safeway", logo: "🛒", eta: "30 min", subtotal: 34.12, tip: "Fastest delivery" },
  { name: "Costco", logo: "📦", eta: "60 min", subtotal: 29.88, tip: "Best value in bulk" },
];

const SPEND_DATA = [
  { week: "W1", amount: 87, budget: 100 }, { week: "W2", amount: 112, budget: 100 },
  { week: "W3", amount: 94, budget: 100 }, { week: "W4", amount: 78, budget: 100 },
  { week: "W5", amount: 103, budget: 100 }, { week: "W6", amount: 91, budget: 100 },
];

const NUTRITION_TARGETS = {
  protein: { val: 142, target: 150, color: C.sage },
  carbs: { val: 210, target: 250, color: C.gold },
  fat: { val: 68, target: 80, color: C.accent },
  fiber: { val: 28, target: 35, color: C.blue },
};

const fmt = (n) => `$${Number(n).toFixed(2)}`;

// ── Micro components ──────────────────────────────────────────────────────────
function Ring({ value, max, color, size = 80, stroke = 8, label, sublabel }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)" }} />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill={C.ink}
          style={{ fontSize: 14, fontWeight: 700, transform: "rotate(90deg)", transformOrigin: "center" }}>
          {value}
        </text>
      </svg>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.ink }}>{label}</div>
        <div style={{ fontSize: 10, color: C.silver }}>{sublabel}</div>
      </div>
    </div>
  );
}

function Pill({ children, color = C.sage, onClick, active }) {
  return (
    <button onClick={onClick} style={{
      padding: "5px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700,
      border: active ? `2px solid ${color}` : `2px solid ${C.border}`,
      background: active ? color + "22" : "white", color: active ? color : C.slate,
      cursor: "pointer", transition: "all .15s",
    }}>{children}</button>
  );
}

function Tag({ children, color = C.sage }) {
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 6, fontSize: 10,
      fontWeight: 700, background: color + "18", color, letterSpacing: .5, textTransform: "uppercase",
    }}>{children}</span>
  );
}

function Card({ children, style = {}, onClick, hover }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: "white", borderRadius: 20, border: `1.5px solid ${C.border}`,
        boxShadow: hov && hover ? "0 12px 40px rgba(0,61,41,.14)" : "0 2px 12px rgba(0,61,41,.06)",
        transition: "all .25s cubic-bezier(.4,0,.2,1)",
        transform: hov && hover ? "translateY(-3px)" : "none",
        cursor: onClick ? "pointer" : "default", ...style,
      }}>{children}</div>
  );
}

function SpendBar({ item }) {
  const pct = Math.min(item.amount / item.budget, 1);
  const over = item.amount > item.budget;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 28, fontSize: 11, fontWeight: 700, color: C.slate }}>{item.week}</div>
      <div style={{ flex: 1, height: 28, background: C.mist, borderRadius: 8, overflow: "hidden", position: "relative" }}>
        <div style={{
          height: "100%", width: `${pct * 100}%`, borderRadius: 8,
          background: over ? `linear-gradient(90deg,${C.accent},#ff9a70)` : `linear-gradient(90deg,${C.sage},${C.lime})`,
          transition: "width 1.2s cubic-bezier(.4,0,.2,1)", display: "flex", alignItems: "center", paddingLeft: 10,
        }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "white" }}>{fmt(item.amount)}</span>
        </div>
        {over && <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: C.silver }}>+{fmt(item.amount - item.budget)}</div>}
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ onNavigate, budget }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 100); }, []);

  const stats = [
    { label: "Weekly Budget", value: fmt(budget), sub: "$78 used", icon: "💰", color: C.sage, pct: Math.min(78/budget*100, 100) },
    { label: "Meals Planned", value: "19/21", sub: "2 missing", icon: "📅", color: C.gold, pct: 90 },
    { label: "Items in Cart", value: "8", sub: "~$42.50", icon: "🛒", color: C.blue, pct: 60 },
    { label: "Waste Score", value: "A-", sub: "↑ from B+", icon: "♻️", color: C.accent, pct: 85 },
  ];

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", height: "100%" }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, color: C.silver, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
          Sunday, March 8 · Good morning 👋
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: C.ink, margin: 0, fontFamily: "'Fraunces', Georgia, serif", lineHeight: 1.2 }}>
          Your week is<br /><span style={{ color: C.sage }}>almost set.</span>
        </h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {stats.map((s, i) => (
          <Card key={s.label} hover style={{
            padding: "18px 20px",
            opacity: animated ? 1 : 0, transform: animated ? "none" : "translateY(20px)",
            transition: `all .5s cubic-bezier(.4,0,.2,1) ${i*.08}s`,
          }}>
            <div style={{ fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.ink }}>{s.value}</div>
            <div style={{ fontSize: 11, color: C.silver, marginBottom: 10 }}>{s.sub}</div>
            <div style={{ height: 4, background: C.mist, borderRadius: 2 }}>
              <div style={{ height: "100%", width: `${s.pct}%`, background: s.color, borderRadius: 2, transition: "width 1.2s ease" }} />
            </div>
            <div style={{ fontSize: 10, color: C.slate, marginTop: 4, fontWeight: 600 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20 }}>
        <Card style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.ink }}>This Week&apos;s Meal Plan</h3>
            <button onClick={() => onNavigate("planner")} style={{ fontSize: 12, color: C.sage, fontWeight: 700, background: "none", border: "none", cursor: "pointer" }}>Edit →</button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 6px" }}>
              <thead>
                <tr>
                  <td style={{ width: 64 }} />
                  {DAYS.map(d => <td key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 800, color: d === "Mon" ? C.sage : C.slate, paddingBottom: 8 }}>{d}</td>)}
                </tr>
              </thead>
              <tbody>
                {MEALS.map(meal => (
                  <tr key={meal}>
                    <td style={{ fontSize: 10, fontWeight: 700, color: C.silver, textTransform: "uppercase", letterSpacing: .5, paddingRight: 8, whiteSpace: "nowrap" }}>{meal}</td>
                    {DAYS.map(day => {
                      const m = INITIAL_MEAL_PLAN[day]?.[meal];
                      return (
                        <td key={day} style={{ padding: "2px 3px" }}>
                          <div style={{
                            background: m ? (day === "Mon" ? C.sage+"15" : C.mist) : "#fafafa",
                            borderRadius: 8, padding: "5px 6px", fontSize: 9,
                            color: m ? C.pine : C.border, fontWeight: m ? 600 : 400,
                            lineHeight: 1.3, minHeight: 28,
                            border: day === "Mon" ? `1px solid ${C.sage}30` : `1px solid ${C.border}`,
                            textAlign: "center",
                          }}>
                            {m ? m.split(" ").slice(0, 2).join(" ") : "—"}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card style={{ padding: 20, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: C.ink }}>Today&apos;s Meals</h3>
              <Tag color={C.sage}>Monday</Tag>
            </div>
            {Object.entries(INITIAL_MEAL_PLAN["Mon"]).map(([meal, name]) => (
              <div key={meal} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.mist}` }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: C.mist, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                  {meal === "Breakfast" ? "🌅" : meal === "Lunch" ? "☀️" : "🌙"}
                </div>
                <div>
                  <div style={{ fontSize: 10, color: C.silver, fontWeight: 700, textTransform: "uppercase", letterSpacing: .5 }}>{meal}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{name}</div>
                </div>
              </div>
            ))}
          </Card>

          <Card style={{ padding: 20 }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 800, color: C.ink }}>Quick Actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: "✨", label: "AI Suggest Missing Meals", action: "chat", color: C.sage },
                { icon: "🛒", label: "Review Cart (8 items)", action: "cart", color: C.blue },
                { icon: "📊", label: "View Spend Analytics", action: "analytics", color: C.gold },
              ].map(a => (
                <button key={a.label} onClick={() => onNavigate(a.action)} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
                  background: a.color+"10", border: `1.5px solid ${a.color}25`,
                  borderRadius: 12, cursor: "pointer", textAlign: "left", transition: "all .15s",
                }}>
                  <span style={{ fontSize: 16 }}>{a.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: a.color }}>{a.label}</span>
                  <span style={{ marginLeft: "auto", color: a.color, fontSize: 14 }}>→</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── AI Chat ───────────────────────────────────────────────────────────────────
function AiChat() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hey! I'm SmartBasket 🛒 — AI grocery & meal planning assistant.\n\nI know your profile: **1-person household**, **$30/week budget**, and **high-protein** goals. How can I help today?\n\nTry asking me:\n• *\"What should I cook this week?\"*\n• *\"I have chicken and spinach — what can I make?\"*\n• *\"Find me budget swaps in my cart\"*" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const bottomRef = useRef(null);
  const QUICK = ["Plan 3 high-protein dinners", "Budget swaps in my cart", "I have chicken + spinach", "Meal prep Sunday ideas"];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streamedText]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setLoading(true);
    setStreamedText("");

    try {
      // ✅ Calls YOUR Next.js API route — key is never in the browser
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.map(m => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, something went wrong.";

      let i = 0;
      const interval = setInterval(() => {
        i += 3;
        setStreamedText(reply.slice(0, i));
        if (i >= reply.length) {
          clearInterval(interval);
          setMessages(prev => [...prev, { role: "assistant", content: reply }]);
          setStreamedText("");
          setLoading(false);
        }
      }, 12);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I had trouble connecting. Please try again!" }]);
      setLoading(false);
    }
  };

  const formatMessage = (text) =>
    text.split("\n").map((line, i) => {
      if (line.startsWith("•") || line.startsWith("-"))
        return <div key={i} style={{ paddingLeft: 8, marginTop: 4, display: "flex", gap: 6 }}><span style={{ color: C.sage }}>•</span><span>{line.slice(1).trim()}</span></div>;
      const html = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*(.*?)\*/g, "<em>$1</em>");
      return <div key={i} style={{ marginTop: i > 0 && line ? 6 : 0 }} dangerouslySetInnerHTML={{ __html: html }} />;
    });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: C.cream }}>
      <div style={{ padding: "20px 28px 16px", borderBottom: `1px solid ${C.border}`, background: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: `linear-gradient(135deg,${C.pine},${C.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🧠</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: C.ink }}>SmartBasket AI</div>
            <div style={{ fontSize: 11, color: C.sage, fontWeight: 600 }}>● Online · Knows your profile</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <Tag color={C.sage}>High-protein</Tag><Tag color={C.blue}>$30/wk</Tag><Tag color={C.slate}>1 personalized</Tag>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 12, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            {m.role === "assistant" && (
              <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg,${C.pine},${C.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, marginTop: 2 }}>🛒</div>
            )}
            <div style={{
              maxWidth: "72%", padding: "12px 16px",
              borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: m.role === "user" ? `linear-gradient(135deg,${C.pine},${C.emerald})` : "white",
              color: m.role === "user" ? "white" : C.ink,
              fontSize: 13, lineHeight: 1.6, fontWeight: 500,
              boxShadow: "0 2px 12px rgba(0,61,41,.08)",
              border: m.role === "assistant" ? `1px solid ${C.border}` : "none",
            }}>
              {m.role === "assistant" ? formatMessage(m.content) : m.content}
            </div>
          </div>
        ))}
        {streamedText && (
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg,${C.pine},${C.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🛒</div>
            <div style={{ maxWidth: "72%", padding: "12px 16px", borderRadius: "18px 18px 18px 4px", background: "white", fontSize: 13, lineHeight: 1.6, fontWeight: 500, boxShadow: "0 2px 12px rgba(0,61,41,.08)", border: `1px solid ${C.border}`, color: C.ink }}>
              {formatMessage(streamedText)}
              <span style={{ display: "inline-block", width: 2, height: 14, background: C.sage, marginLeft: 2, animation: "blink 1s step-end infinite" }} />
            </div>
          </div>
        )}
        {loading && !streamedText && (
          <div style={{ display: "flex", gap: 8, paddingLeft: 44 }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: C.sage, animation: `bounce 1.2s ease-in-out ${i*.2}s infinite` }} />)}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= 2 && (
        <div style={{ padding: "0 28px 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
          {QUICK.map(q => (
            <button key={q} onClick={() => send(q)} style={{ fontSize: 12, padding: "7px 14px", borderRadius: 99, border: `1.5px solid ${C.border}`, background: "white", color: C.slate, cursor: "pointer", fontWeight: 600 }}>{q}</button>
          ))}
        </div>
      )}

      <div style={{ padding: "12px 28px 20px", background: "white", borderTop: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", gap: 10, background: C.foam, borderRadius: 16, padding: "10px 16px", border: `1.5px solid ${C.border}` }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Ask anything about meals, budget, substitutions..."
            style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, color: C.ink, outline: "none" }} />
          <button onClick={() => send()} disabled={!input.trim() || loading} style={{
            width: 36, height: 36, borderRadius: 10, border: "none",
            background: input.trim() ? `linear-gradient(135deg,${C.sage},${C.lime})` : C.border,
            cursor: input.trim() ? "pointer" : "not-allowed", fontSize: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>→</button>
        </div>
      </div>
    </div>
  );
}

// ── Smart Cart ────────────────────────────────────────────────────────────────
function SmartCart({ budget }) {
  const [items, setItems] = useState(CART_ITEMS);
  const [selectedStore, setSelectedStore] = useState(0);
  const [swapped, setSwapped] = useState({});
  const [qtys, setQtys] = useState(Object.fromEntries(CART_ITEMS.map(i => [i.id, i.qty])));

  const total = items.reduce((s, item) => s + (swapped[item.id] ? item.alt.price : item.price) * (qtys[item.id] || 1), 0);
  const savings = items.reduce((s, item) => s + (swapped[item.id] ? item.alt.savings : 0), 0);
  const categories = [...new Set(items.map(i => i.category))];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", height: "100%", overflow: "hidden" }}>
      <div style={{ overflowY: "auto", padding: "24px 28px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.ink, fontFamily: "'Fraunces', Georgia, serif" }}>Smart Cart <span style={{ color: C.sage }}>({items.length})</span></h2>
          {savings > 0 && <div style={{ background: C.sage+"15", border: `1.5px solid ${C.sage}30`, borderRadius: 12, padding: "6px 14px", fontSize: 13, fontWeight: 800, color: C.sage }}>💰 Saving {fmt(savings)} with swaps</div>}
        </div>
        {categories.map(cat => (
          <div key={cat} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: C.silver, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>{cat}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {items.filter(i => i.category === cat).map(item => {
                const isSwapped = swapped[item.id];
                const displayPrice = isSwapped ? item.alt.price : item.price;
                return (
                  <Card key={item.id} style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 14, background: C.foam, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `1px solid ${C.border}`, flexShrink: 0 }}>{item.img}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{isSwapped ? item.alt.name : item.name}</span>
                          {isSwapped && <Tag color={C.sage}>Swapped</Tag>}
                        </div>
                        <div style={{ fontSize: 12, color: C.silver }}>{item.store} · {item.unit}</div>
                        {item.alt && !isSwapped && (
                          <button onClick={() => setSwapped(s => ({ ...s, [item.id]: true }))} style={{ fontSize: 11, color: C.sage, fontWeight: 700, background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 4 }}>
                            💡 Swap for {item.alt.name} — save {fmt(item.alt.savings)}
                          </button>
                        )}
                        {isSwapped && <button onClick={() => setSwapped(s => ({ ...s, [item.id]: false }))} style={{ fontSize: 11, color: C.silver, fontWeight: 700, background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 4 }}>↩ Undo swap</button>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, background: C.foam, borderRadius: 10, padding: "4px 8px", border: `1px solid ${C.border}` }}>
                          <button onClick={() => setQtys(q => ({ ...q, [item.id]: Math.max(1, (q[item.id]||1)-1) }))} style={{ width: 22, height: 22, borderRadius: 6, border: "none", background: C.mist, cursor: "pointer", fontWeight: 700, fontSize: 14, color: C.slate }}>−</button>
                          <span style={{ fontSize: 13, fontWeight: 800, color: C.ink, minWidth: 16, textAlign: "center" }}>{qtys[item.id]}</span>
                          <button onClick={() => setQtys(q => ({ ...q, [item.id]: (q[item.id]||1)+1 }))} style={{ width: 22, height: 22, borderRadius: 6, border: "none", background: C.mist, cursor: "pointer", fontWeight: 700, fontSize: 14, color: C.slate }}>+</button>
                        </div>
                        <div style={{ textAlign: "right", minWidth: 60 }}>
                          <div style={{ fontSize: 15, fontWeight: 800, color: C.ink }}>{fmt(displayPrice * (qtys[item.id]||1))}</div>
                          {isSwapped && <div style={{ fontSize: 10, color: C.silver, textDecoration: "line-through" }}>{fmt(item.price * (qtys[item.id]||1))}</div>}
                        </div>
                        <button onClick={() => setItems(it => it.filter(i => i.id !== item.id))} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.border}`, background: "white", cursor: "pointer", fontSize: 13, color: C.silver }}>×</button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderLeft: `1px solid ${C.border}`, padding: 24, overflowY: "auto", background: C.foam, display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 800, color: C.ink }}>Choose Store</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {STORES.map((store, i) => (
              <button key={store.name} onClick={() => setSelectedStore(i)} style={{
                padding: "12px 14px", borderRadius: 14, textAlign: "left",
                border: selectedStore === i ? `2px solid ${C.sage}` : `1.5px solid ${C.border}`,
                background: selectedStore === i ? C.sage+"10" : "white", cursor: "pointer", transition: "all .15s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontWeight: 800, fontSize: 13, color: C.ink }}>{store.logo} {store.name}</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: selectedStore === i ? C.sage : C.ink }}>{fmt(store.subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, color: C.silver }}>🕐 {store.eta}</span>
                  <span style={{ fontSize: 11, color: C.silver }}>{store.tip}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
        <Card style={{ padding: 18 }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: C.ink }}>Order Summary</h3>
          {[["Subtotal", fmt(total)], ["Delivery fee", "$3.99"], ["Service fee", "$2.50"], savings > 0 && ["Swap savings", `-${fmt(savings)}`]].filter(Boolean).map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
              <span style={{ color: C.slate }}>{k}</span>
              <span style={{ fontWeight: 700, color: k === "Swap savings" ? C.sage : C.ink }}>{v}</span>
            </div>
          ))}
          <div style={{ height: 1, background: C.border, margin: "12px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 16, fontWeight: 800, color: C.ink }}>
            <span>Total</span><span>{fmt(total + 6.49 - savings)}</span>
          </div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.silver, marginBottom: 4 }}>
              <span>Weekly budget</span><span>{fmt(total + 6.49)} / {fmt(budget)}</span>
            </div>
            <div style={{ height: 6, background: C.mist, borderRadius: 3 }}>
              <div style={{ height: "100%", width: `${Math.min((total+6.49)/budget*100,100)}%`, background: total+6.49 > budget ? C.accent : C.sage, borderRadius: 3 }} />
            </div>
          </div>
          <button style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none", background: `linear-gradient(135deg,${C.sage},${C.lime})`, color: "white", fontSize: 15, fontWeight: 800, cursor: "pointer", boxShadow: `0 4px 20px ${C.sage}40` }}>
            Order from {STORES[selectedStore].name} →
          </button>
        </Card>
        <div style={{ background: C.gold+"15", border: `1.5px solid ${C.gold}30`, borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: C.gold, marginBottom: 4 }}>💡 Budget Tip</div>
          <div style={{ fontSize: 12, color: C.slate, lineHeight: 1.5 }}>Accept all 3 suggested swaps to save $9.50 and stay under your $100 budget this week.</div>
        </div>
      </div>
    </div>
  );
}

// ── Analytics ─────────────────────────────────────────────────────────────────
function Analytics() {
  const [tab, setTab] = useState("spend");
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 100); }, []);

  const topCategories = [
    { name: "Protein", pct: 38, amount: 38.20, color: C.sage },
    { name: "Produce", pct: 24, amount: 24.10, color: C.lime },
    { name: "Dairy", pct: 18, amount: 18.05, color: C.gold },
    { name: "Pantry", pct: 12, amount: 12.04, color: C.blue },
    { name: "Bakery", pct: 8, amount: 8.03, color: C.accent },
  ];

  const wasteItems = [
    { name: "Baby Spinach", wasted: 40, cost: 1.80 },
    { name: "Fresh Herbs", wasted: 60, cost: 2.40 },
    { name: "Avocados", wasted: 25, cost: 1.50 },
  ];

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.ink, fontFamily: "'Fraunces', Georgia, serif" }}>Grocery Analytics</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {["spend","nutrition","waste"].map(t => <Pill key={t} active={tab===t} onClick={() => setTab(t)} color={C.sage}>{t.charAt(0).toUpperCase()+t.slice(1)}</Pill>)}
        </div>
      </div>

      {tab === "spend" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
            {[
              { label: "Avg Weekly Spend", value: "$94.17", delta: "↓ $8 vs last month", good: true },
              { label: "On-Budget Weeks", value: "4/6", delta: "66% success rate", good: true },
              { label: "Largest Category", value: "Protein", delta: "38% of spend", good: null },
            ].map((k, i) => (
              <Card key={k.label} style={{ padding: 22, opacity: animated?1:0, transform: animated?"none":"translateY(16px)", transition: `all .5s ease ${i*.1}s` }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: C.ink }}>{k.value}</div>
                <div style={{ fontSize: 12, color: k.good===true?C.sage:k.good===false?C.accent:C.silver, fontWeight: 700, margin: "4px 0 8px" }}>{k.delta}</div>
                <div style={{ fontSize: 11, color: C.silver, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>{k.label}</div>
              </Card>
            ))}
          </div>
          <Card style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.ink }}>Weekly Spend vs Budget ($100)</h3>
              <Tag color={C.slate}>Last 6 weeks</Tag>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {SPEND_DATA.map(d => <SpendBar key={d.week} item={d} />)}
            </div>
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 800, color: C.ink }}>Spend by Category</h3>
            <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
              <svg width={140} height={140} viewBox="0 0 140 140">
                {(() => {
                  let offset = 0;
                  const r = 52, cx = 70, cy = 70, circ = 2*Math.PI*r;
                  return topCategories.map(cat => {
                    const dash = (cat.pct/100)*circ;
                    const el = <circle key={cat.name} cx={cx} cy={cy} r={r} fill="none" stroke={cat.color} strokeWidth={28} strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={-offset} style={{ transform:"rotate(-90deg)", transformOrigin:"center" }} />;
                    offset += dash;
                    return el;
                  });
                })()}
              </svg>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                {topCategories.map(cat => (
                  <div key={cat.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: cat.color, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.ink }}>{cat.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.slate }}>{fmt(cat.amount)}</span>
                    <span style={{ fontSize: 12, color: C.silver, minWidth: 30, textAlign: "right" }}>{cat.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === "nutrition" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 28 }}>
            <h3 style={{ margin: "0 0 24px", fontSize: 15, fontWeight: 800, color: C.ink }}>Weekly Nutrition Averages</h3>
            <div style={{ display: "flex", justifyContent: "space-around" }}>
              {Object.entries(NUTRITION_TARGETS).map(([key, data]) => (
                <Ring key={key} value={data.val} max={data.target} color={data.color} label={key.charAt(0).toUpperCase()+key.slice(1)} sublabel={`${data.val}/${data.target}g`} />
              ))}
            </div>
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[
              { title: "Protein Goal", value: "95%", note: "Great! Hitting your high-protein target most days.", icon: "💪", color: C.sage },
              { title: "Fiber Intake", value: "80%", note: "Add more leafy greens or legumes to close the gap.", icon: "🥦", color: C.blue },
              { title: "Calorie Balance", value: "On track", note: "Averaging 1,850 kcal/day against 1,900 target.", icon: "🔥", color: C.gold },
              { title: "Hydration meals", value: "3.2/day", note: "High-water foods like cucumber and tomato in most meals.", icon: "💧", color: C.blue },
            ].map(n => (
              <Card key={n.title} style={{ padding: 20 }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{n.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: n.color, marginBottom: 4 }}>{n.value}</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.ink, marginBottom: 6 }}>{n.title}</div>
                <div style={{ fontSize: 12, color: C.slate, lineHeight: 1.5 }}>{n.note}</div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "waste" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h3 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800, color: C.ink }}>Food Waste Score</h3>
                <div style={{ fontSize: 12, color: C.silver }}>Based on purchase vs consumption patterns</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 42, fontWeight: 900, color: C.sage, lineHeight: 1 }}>A-</div>
                <div style={{ fontSize: 11, color: C.silver }}>Up from B+</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {wasteItems.map(item => (
                <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{item.name}</span>
                      <span style={{ fontSize: 12, color: item.wasted>40?C.accent:C.silver }}>{item.wasted}% wasted · {fmt(item.cost)} lost</span>
                    </div>
                    <div style={{ height: 8, background: C.mist, borderRadius: 4 }}>
                      <div style={{ height: "100%", width: `${item.wasted}%`, background: item.wasted>40?`linear-gradient(90deg,${C.accent},#ff9a70)`:C.sage, borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, padding: 16, background: C.sage+"10", borderRadius: 14, border: `1px solid ${C.sage}20` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.sage, marginBottom: 4 }}>💡 AI Recommendation</div>
              <div style={{ fontSize: 12, color: C.slate, lineHeight: 1.6 }}>Buy spinach in smaller quantities (5oz vs 10oz bags) — you consistently use only half. This would save ~$3.60/month and reduce waste by 40%.</div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── Meal Planner ──────────────────────────────────────────────────────────────
function Planner() {
  const [plan, setPlan] = useState(INITIAL_MEAL_PLAN);
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [generating, setGenerating] = useState(null);

  const generateMeal = async (day, meal) => {
    const key = `${day}-${meal}`;
    setGenerating(key);
    try {
      // ✅ Calls YOUR Next.js API route securely
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: `${meal.toLowerCase()} meal for ${day} that is high-protein and healthy`, type: "single_meal" }),
      });
      const data = await res.json();
      if (data.meal) setPlan(p => ({ ...p, [day]: { ...p[day], [meal]: data.meal } }));
    } catch {}
    setGenerating(null);
  };

  const mealColors = { Breakfast: C.gold, Lunch: C.blue, Dinner: C.pine };

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.ink, fontFamily: "'Fraunces', Georgia, serif" }}>Weekly Meal Planner</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 12, color: C.silver }}>
          {Object.entries(mealColors).map(([m, c]) => (
            <span key={m} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: c, display: "inline-block" }} />{m}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 12 }}>
        {DAYS.map(day => (
          <div key={day}>
            <div style={{ textAlign: "center", fontSize: 12, fontWeight: 800, color: C.pine, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, padding: "6px 0", background: C.mist, borderRadius: 10 }}>{day}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {MEALS.map(meal => {
                const key = `${day}-${meal}`;
                const isGen = generating === key;
                const isEdit = editing === key;
                const val = plan[day]?.[meal] || "";
                const color = mealColors[meal];
                return (
                  <div key={meal} style={{ background: "white", borderRadius: 12, border: `1.5px solid ${isEdit?color:C.border}`, padding: "10px 10px 8px", minHeight: 80, position: "relative", boxShadow: "0 2px 8px rgba(0,61,41,.05)", transition: "all .2s" }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color, textTransform: "uppercase", letterSpacing: .8, marginBottom: 4 }}>{meal}</div>
                    {isEdit ? (
                      <input autoFocus value={editVal} onChange={e => setEditVal(e.target.value)}
                        onBlur={() => { setPlan(p => ({ ...p, [day]: { ...p[day], [meal]: editVal } })); setEditing(null); }}
                        onKeyDown={e => { if (e.key==="Enter") { setPlan(p => ({ ...p, [day]: { ...p[day], [meal]: editVal } })); setEditing(null); } }}
                        style={{ width: "100%", border: "none", fontSize: 11, fontWeight: 600, color: C.ink, background: "transparent", outline: "none" }} />
                    ) : isGen ? (
                      <div style={{ fontSize: 11, color: C.sage, fontWeight: 600 }}>✨ Generating...</div>
                    ) : val ? (
                      <div onClick={() => { setEditing(key); setEditVal(val); }} style={{ fontSize: 11, fontWeight: 700, color: C.ink, lineHeight: 1.4, cursor: "text" }}>{val}</div>
                    ) : (
                      <div style={{ fontSize: 10, color: C.border, fontStyle: "italic" }}>Empty</div>
                    )}
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      <button onClick={() => { setEditing(key); setEditVal(val); }} style={{ fontSize: 10, color: C.silver, background: C.foam, border: "none", borderRadius: 5, padding: "2px 6px", cursor: "pointer" }}>✏️</button>
                      <button onClick={() => generateMeal(day, meal)} style={{ fontSize: 10, color: C.sage, background: C.sage+"12", border: "none", borderRadius: 5, padding: "2px 6px", cursor: "pointer" }}>✨</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, padding: 20, background: "white", borderRadius: 20, border: `1.5px solid ${C.border}`, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ fontSize: 28 }}>💡</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.ink, marginBottom: 4 }}>Click ✨ on any cell to get an AI-generated meal suggestion</div>
          <div style={{ fontSize: 12, color: C.silver }}>AI knows your profile (high-protein, 1 people, $30/week) and generates personalized suggestions. Click ✏️ to edit manually.</div>
        </div>
      </div>
    </div>
  );
}

// ── Profile ───────────────────────────────────────────────────────────────────
function Profile({ budget, setBudget, household, setHousehold }) {
  const [prefs, setPrefs] = useState({ protein: true, vegan: false, glutenFree: false, dairyFree: false, keto: false, mediterranean: true });

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", height: "100%" }}>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800, color: C.ink, fontFamily: "'Fraunces', Georgia, serif" }}>Your Profile</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: C.ink }}>Household</h3>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
              <span style={{ fontSize: 13, color: C.slate, fontWeight: 600 }}>People in household</span>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
                <button onClick={() => setHousehold(h => Math.max(1,h-1))} style={{ width: 32, height: 32, borderRadius: 10, border: `1.5px solid ${C.border}`, background: "white", cursor: "pointer", fontSize: 16, fontWeight: 700 }}>−</button>
                <span style={{ fontSize: 20, fontWeight: 800, color: C.ink, minWidth: 24, textAlign: "center" }}>{household}</span>
                <button onClick={() => setHousehold(h => h+1)} style={{ width: 32, height: 32, borderRadius: 10, border: `1.5px solid ${C.border}`, background: "white", cursor: "pointer", fontSize: 16, fontWeight: 700 }}>+</button>
              </div>
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: C.slate, fontWeight: 600 }}>Weekly grocery budget</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: C.sage }}>{fmt(budget)}</span>
              </div>
              <input type="range" min={50} max={300} step={10} value={budget} onChange={e => setBudget(Number(e.target.value))} style={{ width: "100%", accentColor: C.sage }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.silver, marginTop: 4 }}><span>$50</span><span>$300</span></div>
            </div>
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: C.ink }}>Dietary Preferences</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {Object.entries(prefs).map(([key, val]) => (
                <button key={key} onClick={() => setPrefs(p => ({ ...p, [key]: !p[key] }))} style={{
                  padding: "8px 16px", borderRadius: 99, fontSize: 13, fontWeight: 700,
                  border: val ? `2px solid ${C.sage}` : `2px solid ${C.border}`,
                  background: val ? C.sage+"15" : "white", color: val ? C.pine : C.silver,
                  cursor: "pointer", transition: "all .15s",
                }}>{val ? "✓ " : ""}{key.charAt(0).toUpperCase()+key.replace(/([A-Z])/g," $1").slice(1)}</button>
              ))}
            </div>
          </Card>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: C.ink }}>Achievements</h3>
            {[
              { icon: "🏆", label: "Budget Keeper", desc: "4 weeks under budget", earned: true },
              { icon: "🥗", label: "Veggie Lover", desc: "5 plant meals this week", earned: true },
              { icon: "♻️", label: "Zero Waster", desc: "Need 2 more weeks of A+ waste score", earned: false },
              { icon: "🎯", label: "Protein Pro", desc: "Hit protein goal 6 days straight", earned: true },
            ].map(a => (
              <div key={a.label} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.mist}`, opacity: a.earned?1:.4 }}>
                <div style={{ fontSize: 24 }}>{a.icon}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.ink }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: C.silver }}>{a.desc}</div>
                </div>
                {a.earned && <Tag color={C.sage}>Earned</Tag>}
              </div>
            ))}
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 800, color: C.ink }}>Saved Stores</h3>
            {STORES.map(s => (
              <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.mist}` }}>
                <span style={{ fontSize: 20 }}>{s.logo}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{s.name}</span>
                <span style={{ marginLeft: "auto", fontSize: 11, color: C.silver }}>{s.eta}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── App Shell ─────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "planner", icon: "📅", label: "Meal Planner" },
  { id: "chat", icon: "✨", label: "AI Assistant" },
  { id: "cart", icon: "🛒", label: "Smart Cart" },
  { id: "analytics", icon: "📊", label: "Analytics" },
  { id: "profile", icon: "👤", label: "Profile" },
];

export default function Page() {
  const [view, setView] = useState("dashboard");
  const [budget, setBudget] = useState(100);      
  const [household, setHousehold] = useState(2);
  const views = {
    dashboard: <Dashboard onNavigate={setView} budget={budget} />,
    planner: <Planner />,
    chat: <AiChat household={household} budget={budget} />,
    cart: <SmartCart budget={budget} />,
    analytics: <Analytics budget={budget} />,
    profile: <Profile budget={budget} setBudget={setBudget} household={household} setHousehold={setHousehold} />,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@700;800;900&family=Sora:wght@400;500;600;700;800&display=swap');
        @keyframes bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', 'DM Sans', sans-serif; background: ${C.cream}; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
        button { font-family: inherit; }
        input { font-family: inherit; }
      `}</style>

      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: 220, background: C.forest, display: "flex", flexDirection: "column", flexShrink: 0, boxShadow: "4px 0 24px rgba(0,0,0,.2)" }}>
          <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 12, background: `linear-gradient(135deg,${C.sage},${C.lime})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛒</div>
              <div>
                <div style={{ color: "white", fontSize: 15, fontWeight: 800, fontFamily: "'Fraunces', Georgia, serif", lineHeight: 1 }}>SmartBasket</div>
                <div style={{ color: C.sage, fontSize: 10, fontWeight: 700, letterSpacing: .5 }}>with Instacart</div>
              </div>
            </div>
          </div>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg,${C.emerald},${C.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>👤</div>
              <div>
                <div style={{ color: "white", fontSize: 12, fontWeight: 700 }}>Kripa</div>
                <div style={{ color: "rgba(255,255,255,.4)", fontSize: 10 }}>1 person · $30/wk</div>
              </div>
            </div>
          </div>
          <nav style={{ flex: 1, padding: "12px" }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => setView(n.id)} style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%",
                padding: "10px 12px", borderRadius: 12, border: "none",
                background: view===n.id ? `linear-gradient(135deg,${C.sage}22,${C.lime}11)` : "transparent",
                borderLeft: view===n.id ? `3px solid ${C.sage}` : "3px solid transparent",
                cursor: "pointer", marginBottom: 2, transition: "all .15s",
              }}>
                <span style={{ fontSize: 16 }}>{n.icon}</span>
                <span style={{ fontSize: 13, fontWeight: view===n.id?800:600, color: view===n.id?C.lime:"rgba(255,255,255,.5)" }}>{n.label}</span>
                {n.id==="cart" && <span style={{ marginLeft: "auto", background: C.sage, color: "white", fontSize: 10, fontWeight: 800, width: 18, height: 18, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>8</span>}
                {n.id==="chat" && <span style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: 4, background: C.lime }} />}
              </button>
            ))}
          </nav>
          <div style={{ padding: "14px 20px", borderTop: "1px solid rgba(255,255,255,.06)" }}>
            <div style={{ background: C.sage+"18", border: `1px solid ${C.sage}30`, borderRadius: 12, padding: "10px 12px" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.sage, letterSpacing: .5, marginBottom: 2 }}>WEEKLY BUDGET</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: "white" }}>$78</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,.4)" }}>/ {fmt(budget)}</span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,.1)", borderRadius: 2 }}>
                <div style={{ height: "100%", width: `${Math.min(78/budget*100, 100)}%`, background: `linear-gradient(90deg,${C.sage},${C.lime})`, borderRadius: 2 }} />
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <main style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 56, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", background: "white", flexShrink: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.slate }}>
              {NAV.find(n=>n.id===view)?.icon} {NAV.find(n=>n.id===view)?.label}
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div style={{ fontSize: 12, color: C.silver }}>March 8, 2026</div>
              <div style={{ width: 1, height: 16, background: C.border }} />
              <div style={{ background: C.sage+"15", border: `1px solid ${C.sage}25`, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: C.sage }}>🟢 API Connected</div>
            </div>
          </div>
          <div style={{ flex: 1, overflow: "hidden" }}>{views[view]}</div>
        </main>
      </div>
    </>
  );
}
