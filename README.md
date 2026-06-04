# Indus Hotel – AI Concierge Chatbot

A fully functional Next.js hotel chatbot with:
- 🤖 AI chat (Gemini 2.5 Flash with Groq fallback)
- 🛏️ Room reservations (saves to memory, emails admin)
- 🍽️ Room service ordering (saves to memory, emails admin)
- 📧 Email notifications via Resend

---

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.local.example .env.local
```
Then open `.env.local` and fill in your API keys:

| Variable | Where to get it |
|----------|----------------|
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) → Get API Key |
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys |
| `RESEND_API_KEY` | [resend.com](https://resend.com) → API Keys |
| `ADMIN_EMAIL` | Your email address (receives booking alerts) |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000` for local dev |

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/indus-hotel.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repo
3. Add all 5 environment variables (same as above, but set `NEXT_PUBLIC_BASE_URL` to your Vercel URL after first deploy)
4. Click Deploy

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI chat endpoint
│   │   ├── reservations/route.ts  # Room booking API
│   │   ├── orders/route.ts        # Room service API
│   │   └── email/route.ts         # Email notifications
│   ├── layout.tsx
│   └── page.tsx                   # Hotel landing page
├── components/
│   └── ChatWidget.tsx             # Instagram-style chat UI
└── lib/
    ├── storage.ts                 # In-memory data store
    ├── aiRouter.ts                # Gemini → Groq fallback
    └── systemPrompt.ts            # Hotel knowledge base
```

---

## Important Notes

### Storage
`storage.ts` uses **in-memory storage** which resets on every redeploy. For production, replace with:
- [Upstash Redis](https://upstash.com) (recommended, free tier)
- [Supabase](https://supabase.com) (free tier, PostgreSQL)

### Email (Resend)
The free Resend plan only lets you send from `@resend.dev` addresses. To send from your own domain (e.g. `noreply@indushotel.com`), verify your domain in Resend settings and update the `from` field in `src/app/api/email/route.ts`.

---

## Contact
Indus Hotel • Thandi Sarak, Hyderabad • +92-22-2782514
