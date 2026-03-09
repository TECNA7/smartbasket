# SmartBasket — AI Meal Planner by Instacart

A full-stack Next.js app with secure Anthropic API integration. Built as a portfolio project for an APM role at Instacart.

## Features
- 📅 Weekly meal planner with AI meal generation
- 🧠 AI chat assistant (Claude-powered, knows your dietary profile)
- 🛒 Smart cart with substitution suggestions & store comparison
- 📊 Analytics dashboard (spend, nutrition, waste score)
- 👤 Profile with dietary preferences & achievements

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Anthropic API key
Create a `.env.local` file in the root:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```
Get your key at https://console.anthropic.com

### 3. Run locally
```bash
npm run dev
```
Open http://localhost:3000

## Deploy to Vercel

### Option A — CLI
```bash
npm install -g vercel
vercel
```

### Option B — GitHub (recommended)
1. Push this repo to GitHub
2. Go to vercel.com → Import project → select your repo
3. Add `ANTHROPIC_API_KEY` in Vercel → Settings → Environment Variables
4. Deploy — every `git push` auto-deploys

## Architecture

```
app/
├── page.js              # Full React UI (client component)
├── layout.js            # Root layout
└── api/
    ├── chat/route.js    # AI chat endpoint (server-side, key never exposed)
    └── generate/route.js # Meal generation endpoint (server-side)
.env.local               # Your API key (never committed to git)
```

The API key lives **only on the server**. Browser never sees it.

## Editing your code
```bash
# Make changes locally
git add .
git commit -m "your change"
git push  # Vercel auto-deploys in ~30s
```
