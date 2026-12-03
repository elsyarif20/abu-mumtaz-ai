# Abu Mumtaz AI — Agency Workspace

Next.js App Router SaaS using Neon PostgreSQL, custom email/password authentication, and OpenAI.

## Requirements
- Node.js 20+
- Neon PostgreSQL database
- OpenAI API key

## Setup
1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to the Neon connection string (include SSL mode).
4. Set `AUTH_SECRET` to a random secret of at least 32 characters.
5. Run `neon/migrations/0001_init.sql` in the Neon SQL Editor.
6. Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`.
7. Run `npm run dev`.

## Security
Passwords are stored as bcrypt hashes. Authentication uses signed JWT sessions in HttpOnly, SameSite=Lax cookies. Never commit `.env.local` or production secrets.

## Deploy
Import this repository into Vercel and configure the environment variables above.
