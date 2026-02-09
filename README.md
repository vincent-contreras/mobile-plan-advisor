# Mobile Plan Advisor

A serverless AI chat application that helps users find the right mobile plan for their trip or stay abroad. Built with Next.js, deployed on Vercel, powered by OpenAI.

## Features

- ChatGPT-style conversational interface
- Conversations stored locally in your browser (no account required)
- AI agent specialized in recommending mobile plans based on eligibility, destination, and needs
- Structured intake workflow to ensure accurate recommendations
- Serverless architecture (Vercel-compatible)
- No database required

## Quick Start

### Prerequisites

- Node.js 18.17 or later
- An OpenAI API key ([get one here](https://platform.openai.com/api-keys))

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/mobile-plan-advisor.git
   cd mobile-plan-advisor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=sk-your-actual-api-key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open the app**

   Visit [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/mobile-plan-advisor&env=OPENAI_API_KEY&envDescription=Your%20OpenAI%20API%20key&envLink=https://platform.openai.com/api-keys)

### Manual Deployment

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/mobile-plan-advisor.git
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Configure environment variables:
     - `OPENAI_API_KEY`: Your OpenAI API key (required)
     - `OPENAI_MODEL`: Optional, defaults to `gpt-4o`

3. **Deploy**
   - Click "Deploy"
   - Your app will be live at `https://your-project.vercel.app`

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | Yes | - | Your OpenAI API key |
| `OPENAI_MODEL` | No | `gpt-4o` | OpenAI model to use |

## Architecture

```
mobile-plan-advisor/
├── agents/
│   └── default/
│       └── AGENT.md          # AI agent system instructions (mobile plan advisor)
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts      # OpenAI API route (server-side)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── chat.tsx              # Main chat component
│   ├── chat-input.tsx        # Message input
│   ├── chat-messages.tsx     # Message list
│   └── message.tsx           # Individual message
└── lib/
    ├── agent.ts              # Agent loader (server-side)
    ├── hooks/
    │   └── use-local-storage.ts
    └── types.ts
```

### How It Works

1. **Agent Definition**: The `agents/default/AGENT.md` file contains the AI's system instructions. This is loaded server-side and prepended to every chat request as an invisible system message.

2. **Chat Storage**: All conversations are stored in the browser's localStorage. No server-side database is used. Conversations persist until the user clears their browser data.

3. **API Route**: The `/api/chat` route handles all OpenAI communication server-side. The API key never reaches the browser.

## Customizing the Agent

Edit `agents/default/AGENT.md` to change the AI's behavior and personality. The content of this file is prepended to every conversation as a system message.

## License

MIT
