# SurgiTech to-do lists

Next.js frontend, Express API, and MongoDB. Includes email/password accounts, private lists, editable tasks, completion toggles, open counts, search, filters, and mobile navigation.

## Deployment architecture

```text
GitHub pull request: build Docker images → run production-container tests
GitHub main push:   CI checks → Railway GitHub integration builds Dockerfiles → deploy
Optional manual:   build/test → GHCR → Railway image digests (requires RAILWAY_TOKEN)

Browser ─HTTPS→ Railway frontend ─private HTTP→ Railway backend ─private→ MongoDB
                   /backend/* proxy             cookie auth
```

The default path uses Railway's native GitHub integration: GitHub Actions tests the containers and Railway builds the same Dockerfiles after CI passes. No Railway API token, GitHub Actions deployment secret, or GHCR package is needed for this path. The optional, manually triggered image workflow preserves the prebuilt GHCR deployment path with immutable digests. Choose one deployment path for each service.

Passwords are hashed with bcrypt. Sessions use one-day HttpOnly, Secure, SameSite=Lax cookies in production. The browser only calls the frontend origin. The server-side proxy forwards cookies and the request Origin to Express. The API checks ownership and rejects foreign browser origins. Signup passwords require 8–32 characters with uppercase, lowercase, a number, and a symbol.

## Run locally without Docker

Requires Node.js 24, npm, MongoDB, and OpenSSL.

1. Run `npm ci` in `backend` and `frontend`.
2. Copy each folder's `.env.example` to `.env`. Start MongoDB and set backend `MONGO_URL`. The defaults use API port 8000 and frontend port 3000.
3. Generate local signing keys from `backend`:

   ```sh
   mkdir -p keys
   openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out keys/private_T.key
   openssl pkey -in keys/private_T.key -pubout -out keys/public_T.key
   ```

4. In `backend`, run `npm run build` then `npm start`.
5. In `frontend`, run `npm run dev`. Open http://localhost:3000.

Set frontend `BACKEND_URL` to the API URL. It is read **at runtime**, so changing the backend address does not require rebuilding the image. Keep `APP_ORIGIN` equal to the exact frontend origin, without a trailing slash.

## Run the production containers locally

Requires Docker Engine with Docker Compose v2 or later, plus Node.js to create development keys.

From the repository root:

```sh
node scripts/create-dev-keys.cjs
docker compose --env-file .env.docker up --build --detach --wait --wait-timeout 180
```

Open http://localhost:3000. MongoDB data persists in the `mongo-data` named volume. Only the frontend is exposed, bound to local loopback; the API and MongoDB stay on the Compose network. These local MongoDB settings are for development, not a public production database.

`.env.docker` contains generated test/development keys, is ignored by Git, and is never sent to the image build. The generator refuses to overwrite existing keys. Keep the same keys to preserve sessions across container restarts. Use a separate key pair for production.

If port 3000 is occupied, prefix Compose commands with `FRONTEND_PORT=3018`, then open http://localhost:3018. Use the same port for test URLs.

```sh
TEST_API_URL=http://localhost:3000/backend TEST_APP_ORIGIN=http://localhost:3000 REQUIRE_SECURE_COOKIE=1 node backend/tests/integration.cjs
TEST_APP_URL=http://localhost:3000 node scripts/smoke.cjs
docker compose --env-file .env.docker stop
```

The integration tests create uniquely named test users. They exercise signup/login validation, cookie forwarding, secure cookie attributes, persisted CRUD, logout, and cross-account isolation. Run them only against a test database: they leave test accounts behind. The public post-deploy smoke test creates no accounts or list data.

To restart: `docker compose --env-file .env.docker up --detach --wait`. To remove containers without deleting database contents: `docker compose --env-file .env.docker down`. Deleting the named volume erases local data.

## Railway deployment from GitHub (no RAILWAY_TOKEN)

This is the default deployment path. `.github/workflows/railway-github.yml` runs on pushes to `main` and on pull requests. It builds both Docker images and tests the isolated production stack without publishing packages or calling Railway's API. Railway's installed GitHub integration detects the push, waits for CI, then builds and deploys each service from its Dockerfile.

No `RAILWAY_TOKEN`, GitHub production environment, GHCR credentials, or API deployment script is required. This does **not** make Railway hosting free: compute, database, storage, and builds remain subject to your Railway account's plan, trial, and usage limits. See [Railway pricing](https://docs.railway.com/pricing).

### Connect the repository once

1. Connect your GitHub account to Railway and grant Railway's GitHub App access to this repository. At least one Railway project member must have contributor access to the repository.
2. In a Railway project, create two empty services named **backend** and **frontend**. Add MongoDB with persistent storage, or use your existing secured database.
3. Set each app service's Root Directory **before its first deploy**:

   | Service  | Root Directory | Builder    | Dockerfile   |
   | -------- | -------------- | ---------- | ------------ |
   | backend  | `/backend`     | Dockerfile | `Dockerfile` |
   | frontend | `/frontend`    | Dockerfile | `Dockerfile` |

   Each Dockerfile's build context is its own folder. Leave custom build/start commands empty; the Dockerfiles supply them. If migrating existing image services, disconnect the Docker Image source first. Do not leave the source configured as a GHCR image.

4. Connect **both** services to this GitHub repository, select branch **main**, and enable automatic deployments. If you deploy another branch, update the push branch in `railway-github.yml` to match.
5. Use the runtime variables and health settings in [Runtime variables and networking](#runtime-variables-and-networking). In particular, production signing keys remain required even though an API token is not. Generate a frontend public domain with target port 3000 and set backend `APP_ORIGIN` to its exact HTTPS origin.
6. Push this workflow to `main`. In each Railway service's Settings, enable **Wait for CI** after the push workflow is detected. Accept any pending GitHub App permission updates. For the first deployment, confirm CI has passed before deploying; subsequent pushes can be gated automatically.
7. Apply the staged settings and deploy. Railway builds `/backend/Dockerfile` and `/frontend/Dockerfile` separately. Check backend `/ready-check` and frontend `/health`, then perform the browser checks below.

Do not restrict watch paths initially if you want every push to trigger both services. The new workflow has no path filter or cancellation group, so it runs checks on every push to the configured branch. Failed CI should prevent deployment when Wait for CI is enabled.

### Normal updates

```sh
git add .
git commit -m "Update application"
git push origin main
```

GitHub Actions runs **Railway GitHub checks**. Railway handles the actual deployment automatically through the repository connection; a successful CI run alone cannot configure or deploy a service that has not been connected in Railway. The optional token-based workflow is manual-only and cannot fail or deploy automatically on pushes.

Railway supplies `RAILWAY_GIT_COMMIT_SHA` to the Docker build, and the images use it as their reported version. Check `https://<frontend-domain>/health` after deployment; `version` and `backendVersion` should match the deployed commit after both services update. You can also run the read-only checks yourself:

```sh
TEST_APP_URL=https://<frontend-domain> node scripts/smoke.cjs
```

To roll back this path, use each Railway service's previous successful deployment, or revert the code in Git and push the revert. Do not run the optional GHCR workflow against these GitHub-connected services unless deliberately switching their source back to images.

See [GitHub autodeploys and Wait for CI](https://docs.railway.com/deployments/github-autodeploys) and [monorepo root directories](https://docs.railway.com/deployments/monorepo).

## Runtime variables and networking

These settings apply to **both** deployment paths. Reference examples assume services named `backend` and `MongoDB`; use your exact, case-sensitive service names. Generate a public HTTPS domain for **frontend**, target port **3000**. Keep backend and MongoDB private. Set the following runtime variables in Railway:

| Service  | Variable                 | Value                                                   |
| -------- | ------------------------ | ------------------------------------------------------- |
| backend  | `PORT`                   | `8000`                                                  |
| backend  | `MONGO_URL`              | `${{MongoDB.MONGO_URL}}` or your secured MongoDB URI    |
| backend  | `APP_ORIGIN`             | `https://<your-frontend-domain>` with no trailing slash |
| backend  | `JWT_PRIVATE_KEY_BASE64` | Base64-encoded production private PEM, sealed           |
| backend  | `JWT_PUBLIC_KEY_BASE64`  | Base64-encoded matching public PEM, sealed              |
| frontend | `PORT`                   | `3000`                                                  |
| frontend | `BACKEND_URL`            | `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8000`       |

`NODE_ENV=production` and frontend `HOSTNAME=0.0.0.0` are set in the images. The backend binds to `::` to support Railway private IPv6 networking and IPv4 connections. `APP_VERSION` comes from the Railway Git commit SHA for native GitHub builds, or from the GitHub Actions commit SHA for prebuilt images. Do not override it in Railway.

### Production JWT keys: generate, encode, validate, then deploy

Complete this step **before deploying the backend**. It applies to both the native GitHub path and the optional image path. These JWT keys are application secrets; they are unrelated to the optional `RAILWAY_TOKEN`. The old `ACCESS_KEY` and `REFRESH_ACCESS_KEY` variables are not read by the current authentication code. Sessions expire after one day; there is no automatic refresh-token flow.

The required transformation is:

```text
Complete PEM file (BEGIN line + key body + END line + line breaks)
    → base64-encode the entire file ONCE
    → paste only that command's output into Railway's Value field
```

Base64 is an encoding, not encryption. Treat the encoded private key as a secret just like the original file. Do not commit it, put it in build arguments or frontend variables, or share it in screenshots, chat, CI logs, or support tickets.

#### 1. Generate one matching production pair

Open a terminal in a secure directory **outside the repository**, and keep it open for the encoding commands below. You need OpenSSL. Use a production pair separate from local development and CI keys.

If you already have a valid matching pair, use those files and skip generation. The `-out` options below write files and can overwrite existing files with the same names. Do not regenerate keys for every deployment: replacing them invalidates existing sessions. Back up the production pair in a secure secret store.

```sh
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private_T.key
openssl pkey -in private_T.key -pubout -out public_T.key
```

These commands **create files**. Any dots, plus signs, or progress messages printed by OpenSSL are not the key and must not be copied to Railway. `public_T.key` is derived from `private_T.key`, so these two files belong together. The generated private key is unencrypted; protect the file and store its encoded value as a sealed Railway variable.

#### 2. Encode the complete files, separately

Still in the directory containing those two files, run the following commands **one at a time**. Node.js is already required by this project; these encoding commands work on Linux, macOS, and Windows and print a single base64 line with a final newline.

For **`JWT_PRIVATE_KEY_BASE64`**, run:

```sh
node -e "console.log(require('node:fs').readFileSync('private_T.key').toString('base64'))"
```

Copy the entire output line into the **Value** field for `JWT_PRIVATE_KEY_BASE64`. Keep this output private.

For **`JWT_PUBLIC_KEY_BASE64`**, run separately:

```sh
node -e "console.log(require('node:fs').readFileSync('public_T.key').toString('base64'))"
```

Copy that entire output line into the **Value** field for `JWT_PUBLIC_KEY_BASE64`.

If your files are in another folder, change the filenames in the commands to their actual paths. For example, when running from the repository root against development keys, use `backend/keys/private_T.key` and `backend/keys/public_T.key`. The path is an input to the command; it is not the Railway variable's value.

The equivalent Linux commands are `base64 -w 0 private_T.key` and `base64 -w 0 public_T.key`; on macOS use `base64 < private_T.key | tr -d '\n'` and the corresponding public filename. Those commands do not print a final newline: do not accidentally copy your terminal prompt after the output. The Node commands above avoid that ambiguity.

**What exactly goes into Railway?**

| Part                                                       | What to enter                                                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Variable name                                              | Exactly `JWT_PRIVATE_KEY_BASE64` or `JWT_PUBLIC_KEY_BASE64`                                               |
| Variable value                                             | Only the full output line from the matching encoding command                                              |
| PEM BEGIN/END lines                                        | They are included in the input file and encoded automatically; do not paste or add them around the output |
| Quotes, backticks, or shell prompt                         | Do not include them                                                                                       |
| `JWT_PRIVATE_KEY_BASE64=` / `JWT_PUBLIC_KEY_BASE64=`       | Do not include an assignment in Railway's Value field; the name has its own field                         |
| An old password, random string, or OpenSSL progress output | Never use these as a key value                                                                            |

Do not remove PEM headers before encoding. Do not encode only the text between them. Do not run the base64 command on a file containing an already encoded value: that encodes it twice.

#### 3. Validate the values locally without printing the keys

The validator checks key parsing, RSA type, minimum 2048-bit size, matching public/private halves, and a token sign/verify round trip. It does not need MongoDB or a running API.

For a local check, put the **same two encoded values you intend to deploy** in your ignored `backend/.env`, using the exact variable names. Remove the leading `#` from those two example lines when using environment-based keys. Do not put raw PEM text there. Then run from `backend`:

```sh
npm ci
npm run build
NODE_ENV=production npm run check:keys
```

The last command is for Linux/macOS. In PowerShell, use `$env:NODE_ENV = 'production'; npm run check:keys` for the last step. Expected successful output:

```text
PASS: JWT keys are valid, match, and can sign/verify an RS256 session.
```

Use production mode for this check: development mode falls back to `backend/keys/*.key` when a variable is absent, which could validate local files instead of the values you intended to deploy. If JWT variables are present, they take precedence over local key files; changing the files will not fix an old, incorrect environment value. Existing shell environment variables also take precedence over `.env`, so clear stale exports or use a fresh terminal if edits appear to have no effect.

This local check does **not** prove that Railway has the same values. It only validates the environment supplied to the local command. The validator never prints the private key or generated token. `npm run test:keys` runs regression tests using temporary generated test keys, not your production keys.

#### 4. Set the values on the correct Railway service

1. Open the intended Railway **project** and select its active deployment **environment**, such as `production`.
2. Open the **backend** service → **Variables**. These variables do not belong on the frontend service or in GitHub Actions secrets.
3. Create/update `JWT_PRIVATE_KEY_BASE64` and `JWT_PUBLIC_KEY_BASE64`. Paste the two validated output lines into their separate Value fields, without PEM headers, assignments, quotes, or a leading `#`. Use sealed variables where available.
4. Apply any staged variable changes and deploy/redeploy the backend using the latest code. Saving a different environment's variables, or looking at logs from an older deployment, will not verify the current backend.
5. Check the newest backend deployment's runtime logs. Startup validation rejects invalid keys **before** the API begins accepting requests. Correct the configuration instead of removing validation.
6. Confirm backend readiness, then sign in through the frontend over HTTPS. After both services are ready, frontend `/health` should return `ok: true`.

Docker excludes `.env` and `keys/` from its build context. Committing `.env.example`, editing a local `.env`, or uploading PEM files to your workstation does not configure Railway. In production, the backend requires both environment variables and does not fall back to key files. Keep the same pair across deployments and backend replicas.

#### 5. Resolve the exact diagnostic

Errors name the affected variable but never include its value. Share only the error message if you need help.

| Error text contains                                     | Meaning and action                                                                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `missing or empty on this backend service`              | Check the exact name, backend service, active environment, and staged changes; then redeploy. A commented `# ...` example is not a configured variable. |
| `contains raw PEM text`                                 | The value contains a `-----BEGIN ...` line. Encode the original complete PEM file once and paste only the output.                                       |
| `includes the variable assignment`                      | Remove the `JWT_...=` prefix from Railway's Value field.                                                                                                |
| `not valid base64`                                      | Re-copy the full command output without quotes, backticks, labels, a terminal prompt, or other extra characters.                                        |
| `base64-encoded twice`                                  | Start from the original PEM file, not an exported base64 string; encode it only once.                                                                   |
| `contains a PUBLIC key` for the private variable        | Encode `private_T.key` for `JWT_PRIVATE_KEY_BASE64`; the files/values were swapped.                                                                     |
| `contains a PRIVATE key` for the public variable        | Encode `public_T.key` for `JWT_PUBLIC_KEY_BASE64`.                                                                                                      |
| `encrypted private key`                                 | This app does not accept a passphrase-protected private key. Use the unencrypted output of the documented generation command and protect its storage.   |
| `literal backslash-n`                                   | Do not replace PEM line breaks with the characters `\n`; encode the original file directly.                                                             |
| `decodes successfully, but ... not a valid RSA ... PEM` | The encoded content is incomplete, the wrong file, or unsupported content. Validate the complete original file and re-encode it.                        |
| `at least 2048 bits for RS256`                          | Use the documented RSA 2048-bit-or-larger generation command.                                                                                           |
| `does not match`                                        | Derive the public key from the same private file, then encode both files again. Do not mix pairs from different machines or generations.                |

Older backend versions reported one generic “must contain the base64 encoding” error for several of these cases, including missing variables. Deploy the latest validation code to get the specific diagnostic. A valid local configuration and an invalid Railway configuration can coexist; changing one never updates the other automatically.

A signed-out `GET /auth/me` returning **401** is expected. A **400** login response means the request or credentials were rejected. A **500** means a server-side failure: inspect the current runtime logs rather than assuming a CORS problem. A **403** on login/mutations points to the origin check; verify `APP_ORIGIN`. A **503** from the frontend proxy points to backend reachability/readiness; verify `BACKEND_URL` and the actual backend port.

Configure Railway service deployment settings:

| Setting             | backend               | frontend              |
| ------------------- | --------------------- | --------------------- |
| Healthcheck path    | `/ready-check`        | `/health`             |
| Healthcheck timeout | 120 seconds           | 120 seconds           |
| Restart policy      | On failure, 5 retries | On failure, 5 retries |
| App sleeping        | Disabled              | Disabled              |

Frontend `/health` also checks backend database readiness. Docker HEALTHCHECK instructions support local Compose; configure Railway's healthcheck settings explicitly because container healthchecks do not replace platform settings. Make sure the database volume and services remain active throughout judging.

## Optional: deploy prebuilt GHCR images with a Railway token

The existing `.github/workflows/railway.yml` is retained as **Optional GHCR image deployment**, but is now manual-only (`workflow_dispatch`). Use this alternative only when you want GitHub to publish the tested images and update Railway via its API. It still requires the token and GitHub production configuration below. It does not run on ordinary pushes or pull requests.

You need a GitHub repository with Actions/Packages enabled and a Railway project. Use a Railway-managed MongoDB with persistent storage, or an existing properly secured MongoDB deployment with backups. Never expose the local Compose MongoDB configuration publicly.

### 1. Publish the first images

Push this code to the `main` branch. In GitHub → Actions → **Optional GHCR image deployment**, choose **Run workflow**, branch `main`, and enable **publish_only**. This builds, tests, and publishes images while skipping Railway deployment. Ordinary pushes only run the token-free GitHub checks. Use this manual publish-only run to create the initial packages without deployment credentials.

Two packages are created, with the repository name lowercased:

```text
ghcr.io/<owner>/<repository>-backend:<full-commit-sha>
ghcr.io/<owner>/<repository>-frontend:<full-commit-sha>
```

No custom publishing token is needed: Actions uses its `GITHUB_TOKEN` with `packages: write`. If packages already exist, grant this repository Actions write access in their package settings.

Images may be private by default. Railway supports private registry credentials on its Pro plan; public images work on other plans. For private GHCR packages, create a separate GitHub token with `read:packages` and access to both packages (authorize organization SSO if required). Store it in each Railway service's **Source → Registry Credentials**. Do not give Railway the short-lived Actions token. Alternatively, explicitly make both packages public if publishing the application images is acceptable.

### 2. Create Docker Image services (optional path)

These source settings apply only to the prebuilt-image path; GitHub-connected services should follow the token-free section above.

Create Docker Image services named **backend** and **frontend**, using the corresponding published image paths above. Do not connect these services to GitHub source builds. Clear any build/start command overrides: each image supplies its own CMD. Disable image auto updates so releases remain controlled by CI.

Also add MongoDB with a persistent volume. Use the shared [runtime variables and networking](#runtime-variables-and-networking) settings above before continuing with this optional deployment path.

### 3. Configure GitHub production deployment

Create a GitHub Actions environment called **production** under repository Settings → Environments. You may restrict it to `main` and enable required reviewers if your team wants release approval.

Create a Railway **project token scoped to the production environment** under project Settings → Tokens. Add these to the GitHub `production` environment:

| Kind     | Name                          | Value                                         |
| -------- | ----------------------------- | --------------------------------------------- |
| Secret   | `RAILWAY_TOKEN`               | Production-scoped Railway project token       |
| Variable | `RAILWAY_PROJECT_ID`          | Project UUID                                  |
| Variable | `RAILWAY_ENVIRONMENT_ID`      | Production environment UUID                   |
| Variable | `RAILWAY_BACKEND_SERVICE_ID`  | Backend service UUID                          |
| Variable | `RAILWAY_FRONTEND_SERVICE_ID` | Frontend service UUID                         |
| Variable | `APP_URL`                     | Full frontend HTTPS origin, no trailing slash |

Copy IDs from Railway service/project URLs or its settings. Database credentials and JWT keys belong only in Railway; CI doesn't need production database access.

### 4. Deploy and verify

Manually run **Optional GHCR image deployment** on `main` with **publish_only disabled**. A push alone never triggers this optional workflow.

The workflow:

1. Builds Linux/amd64 multi-stage images from locked npm dependencies. The runtime stages run as the non-root `node` user.
2. Starts both production images with isolated MongoDB and temporary test keys.
3. Runs integration tests through the frontend proxy and smoke tests for pages, health, origin rejection, and matching commit versions.
4. Pushes the **same tested images**, tagged with the commit SHA, to GHCR.
5. Uses pinned Railway CLI `5.91.2` to update both service image sources to their exact `@sha256:…` digests in one environment configuration change. Railway pulls and deploys those images without rebuilding.
6. Polls the public HTTPS health endpoint until both services report the expected commit, then checks the public pages and foreign-origin rejection. A failed check fails the deployment job.

The default **Railway GitHub checks** workflow runs on pushes and pull requests without publishing images or using tokens. Optional image deployment runs only when manually selected on `main`; those manual runs are serialized. GitHub permissions and any production environment approvals control the optional releases.

After CI succeeds, manually check the live site in a browser: signup, create a list, add/complete/edit/delete a task, rename/delete a list with confirmation, refresh, sign out, and verify the hamburger drawer on a phone. Also sign in from another browser to verify persisted data. CI tests cover the API and server responses, not a full interactive browser walkthrough.

### Rollback and failure handling

CI checks happen before publishing/deploying. If deployment or public smoke checks fail, inspect Railway deployment logs and service health. Healthy old instances may continue serving while a replacement fails startup, but the two services are not an atomic release: one can deploy before the other. Keep API changes backward compatible.

To roll back, use Railway's previous successful deployment rollback for **both services**, or set both Docker Image sources to the previous known-good SHA tags/digests in service settings and deploy. Keep older GHCR image versions so they remain pullable. A workflow rerun builds the selected commit again; it is not a rollback to an existing image. No database migration or destructive cleanup runs during deployment.

Troubleshooting:

- **Image pull denied:** confirm GHCR visibility, package access, Railway plan, and registry credentials on both services.
- **Database startup failure:** check the MongoDB URI, database service health and volume. For Atlas, allow Railway's outbound connection using a supported network arrangement; don't disable TLS checks.
- **403 on login or mutations:** `APP_ORIGIN` must exactly match the browser's HTTPS origin.
- **Login returns 500 after correct credentials:** check the backend's runtime error log. JWT signing requires matching RSA PEM keys, each at least 2048 bits. `JWT_PRIVATE_KEY_BASE64` and `JWT_PUBLIC_KEY_BASE64` must contain base64 of the complete PEM files, not file paths, arbitrary passwords, or the old `ACCESS_KEY` values. From `backend`, run `npm run build` and `npm run check:keys` to validate local `.env` without printing the keys. Key validation also runs before production startup; repair the Railway variables before deploying an invalid configuration. Diagnostics distinguish missing values, raw PEM, invalid base64, double encoding, swapped public/private keys, and mismatched pairs without printing key contents. If a correct value still appears missing, check that it is set on the backend service in the active environment, apply staged variable changes, and redeploy the latest code.
- **Login works but session disappears:** inspect the proxied Secure/HttpOnly cookie, use HTTPS, and ensure the same JWT key pair is kept across deploys and replicas.
- **Frontend returns 503:** check `BACKEND_URL`, the backend's private domain and port 8000, and backend readiness. Rebuilds are not required for a URL change.
- **Health waits on an old commit:** remove any Railway `APP_VERSION` override and verify both image sources reference this release. Check each service's deployment logs.
- **Wrong deployment path:** source builds are expected for GitHub-connected services. For the optional prebuilt workflow, use Docker Image services instead. Do not enable both release methods for the same services.

## Verification and project notes

Outside Docker: `npm run build --prefix backend`, `npm run lint --prefix frontend`, and from `frontend`, `npx tsc --noEmit` and `npx next build --webpack`. Docker uses webpack to avoid environment-specific Turbopack CSS-worker restrictions. The frontend is packaged with Next.js standalone output.

`.dockerignore` files exclude local `.env` files, signing keys, node_modules, and build output. MongoDB data and secrets never belong in an image. Existing legacy items without a list are not returned by the list API; back up and migrate an existing database before switching a production installation.

Verified locally: both production images build from clean Docker contexts and run as non-root without bundled local secret files. Full-stack container tests pass for secure cookie forwarding, valid/foreign origins, cross-browser persistence, list/item CRUD, account isolation, readiness, pages, and proxy request-size limits. Compose configuration, workflow structure, and workflow shell syntax were also checked. Frontend lint and type checks pass without warnings.

Railway authentication and repository/environment secrets are not configured in this workspace, so publishing to GHCR and deployment to Railway have not been executed here. A public deployment is only verified once a configured GitHub Actions release and its live smoke checks succeed; a live submission URL is not included here.

References: [Railway GitHub autodeploys](https://docs.railway.com/deployments/github-autodeploys), [Railway image deployment](https://railway.com/guides/private-container-registry), [private registries](https://docs.railway.com/builds/private-registries), [environment configuration](https://docs.railway.com/cli/environment), and [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).
