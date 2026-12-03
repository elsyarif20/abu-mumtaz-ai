# Abu Mumtaz AI — Agency Workspace

Next.js App Router starter for a multi-skill AI agency SaaS.

## Requirements
- Node.js 20+
- Supabase project
- OpenAI API key

## Setup
1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and set credentials.
3. Run `supabase/migrations/0001_init.sql` in Supabase SQL Editor.
4. Run `supabase/storage-setup.sql` to configure private storage.
5. Start with `npm run dev`.

## Environment variables
See `.env.example`. Never commit `.env.local` or production secrets.

## Build
`npm run build`

## Deploy
Import this repository into Vercel and configure the environment variables.
