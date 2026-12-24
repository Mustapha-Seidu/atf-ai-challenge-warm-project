# SurgiTech to-do lists

A responsive Next.js frontend and Express/MongoDB API with email/password accounts, private lists, editable tasks, completion toggles, open counts, search and All/Open/Done filters.

Requires Node.js 24+, npm, MongoDB and OpenSSL. Passwords are hashed with bcrypt. A one-day signed session uses an HttpOnly cookie; production cookies require HTTPS. Session expiry requires signing in again.

## Local setup

1. Run `npm ci` in both `backend` and `frontend`.
2. Copy each folder's `.env.example` to `.env`. Start MongoDB and set `MONGO_URL`. Set frontend `BACKEND_URL` to the API address. The browser uses `/backend/*` on the frontend origin; Next.js proxies requests and cookies to Express.
3. Generate private local signing keys from `backend` (never commit or publish them):

   ```sh
   mkdir -p keys
   openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out keys/private_T.key
   openssl pkey -in keys/private_T.key -pubout -out keys/public_T.key
   ```

4. In `backend`, run `npm run build` then `npm start` (port 8000).
5. In `frontend`, run `npm run dev` and open http://localhost:3000. Create an account, then use **Add a list**.

Signup passwords require 8–32 characters including uppercase, lowercase, a number and a symbol. No email service is required.

## Verification

- Backend: `npm run build`.
- Frontend: `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- If the environment blocks Turbopack's CSS worker from binding a local port, use `npx next build --webpack`.
- API integration: start the API against a **dedicated test database**, then run `TEST_API_URL=http://localhost:8000 npm test` in `backend`. Tests create unique users and exercise validation, cookie authentication, persisted CRUD and isolation between accounts. They leave test accounts behind.

## Deployment

Deploy backend and frontend as separate Node services. Supply a persistent MongoDB URL, provision the key files securely in the backend working directory, set backend `NODE_ENV=production` and `APP_ORIGIN` to the frontend's exact HTTPS origin, and set frontend `BACKEND_URL` before building. Run `npm run build` / `npm start` for each service. The backend health endpoints are `/health` and `/ready-check`.

Public deployment has not been verified in this workspace; no live submission URL is included. Keep services and the database running through judging. Existing legacy items without a list are not included in the new list API; back them up and migrate them before using an existing production database.
