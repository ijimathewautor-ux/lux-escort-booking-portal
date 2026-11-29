# Aster House — private booking portal

Responsive Next.js booking-intake portal with a PostgreSQL-backed manager dashboard. All requests remain pending until a manager reviews them; the portal does not process or verify payments.

## Requirements
- Node.js 20+
- PostgreSQL database
- HTTPS in production

## Setup
1. Copy `.env.example` to `.env` and set `DATABASE_URL`, a unique `ADMIN_EMAIL`, an `ADMIN_PASSWORD` (prefer a bcrypt hash generated with `npx tsx -e 'import bcrypt from "bcryptjs"; console.log(await bcrypt.hash(process.argv[1], 12))' 'your-long-password'`), and a random `SESSION_SECRET` of 32+ characters.
2. Install dependencies: `npm install`.
3. Create database tables: `npm run db:push`.
4. Start locally: `npm run dev`.
5. Sign in at `/admin`, add manager-issued booking codes, and configure email, WhatsApp, SMS and currency.

## Production notes
- Deploy behind HTTPS and configure trusted proxy forwarding headers. Rate limiting in this starter uses process memory; replace it with a shared store (for example Redis) before multi-instance production deployment.
- Set a strong secret and administrator password. Use a managed PostgreSQL provider with backups, least-privilege credentials and appropriate access controls.
- Review privacy, retention and terms with qualified Nigerian counsel before accepting real customer data. Set and enforce a retention schedule; delete records when no longer needed.
- Do not use the portal for unlawful services or where adult status, voluntary consent and safety cannot be established. The form is not identity or age verification and does not replace manager review.
- Email, SMS and WhatsApp are opened on the customer's device; the site does not send messages automatically.
- Consider adding CSRF protection, audit logging, durable rate limiting, database encryption at rest, and operational monitoring before production.
