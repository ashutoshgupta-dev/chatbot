# AI Chatbot — Next.js 15 + Tailwind CSS + shadcn/ui

A full-featured AI chatbot built with Next.js 15, Tailwind CSS, and Claude API.

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
Open `.env.local` and replace `your_api_key_here` with your Anthropic API key.
Get your key from: https://console.anthropic.com/

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features
- Real-time AI chat powered by Claude
- Full conversation history
- Typing indicator
- Keyboard shortcuts (Enter to send, Shift+Enter for new line)
- Suggested prompts on empty state
- Clear chat button
- Responsive design
- Dark theme

## Tech Stack
- **Next.js 15** — App Router
- **Tailwind CSS** — Styling
- **shadcn/ui** — UI Components
- **Claude API** — AI Backend
- **TypeScript** — Type Safety

## Deployment (Vercel)
1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Add `ANTHROPIC_API_KEY` in Environment Variables
4. Deploy!
