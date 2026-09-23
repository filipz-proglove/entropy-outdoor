# Project context: Mountain guiding / hiking org app

## What the app is
A simple app for a mountain guiding / hiking organization:
- A list of **members** of the org.
- **Activities** (hikes, climbs, etc.) attached to members (many-to-many: an activity has many participants, a member has many activities).
- Scale: several hundred users, max ~1,000–2,000.
- Members must at least be able to **read their own data** (profile + activities). Offline access (mountains = no signal) is desirable but **out of scope for now**.
- Admins/guides create and edit activities and members.
- Reporting wanted, e.g. **"members who haven't been active for a while"** (leads for re-engagement).
- Users are in Serbia/EU → GDPR applies; host in an EU region.
- **AWS:** account `248385580456`, region **`eu-west-1`**.

## Decided stack
| Layer | Choice |
|---|---|
| Repo | GitHub (initialized), monorepo: `/frontend` and `/backend` |
| Frontend | React + Vite + TypeScript, **React Router**, **TanStack Query**; plain CSS with brand tokens from entropycommunity.com (PWA later, with offline) |
| Frontend hosting | **Amplify Hosting** (frontend only), connected to the GitHub repo; build spec `amplify.yml` at repo root with `appRoot: frontend`, Node 22 via `frontend/.nvmrc`. SPA rewrite rule must be added in the Amplify console. |
| Offline | **Not now.** Later: `vite-plugin-pwa` (Workbox) for app shell; **TanStack Query** persisted to **IndexedDB** for data cache |
| UI kit | Mantine or shadcn/ui (not decided) |
| Auth | **Cognito** user pool (SAM stack `entropy-backend`): email sign-in, admin-created users only (invite email with temp password), groups `admin` / `guide` / `member`, SPA client without secret (SRP). Frontend uses the Amplify Auth library (`aws-amplify/auth`) with our **own login page** (no `<Authenticator>`); pool/client IDs via `VITE_COGNITO_*` env vars. Users are created with `backend/scripts/create-user.sh`. |
| API | **API Gateway HTTP API** with Cognito JWT authorizer, REST (no GraphQL) |
| Backend | **Python AWS Lambda**, **one Lambda per resource** (`members`, `activities`, `reports`, …), each using **Lambda Powertools** `APIGatewayHttpResolver` for its routes; shared code (models, auth, DynamoDB access) via a layer or shared package |
| Database | **DynamoDB**, single-table design (developer is experienced with DynamoDB) |
| Files | S3 + presigned URLs (GPX tracks, photos) |
| Scheduled jobs | EventBridge schedule → Lambda (e.g. inactive-member report) → email via SES |
| IaC | **AWS SAM** |
| CI/CD | Amplify builds frontend; backend deployed manually at first, later via **GitHub Actions** (OIDC role, no stored AWS keys, triggered on changes in `/backend`) |

## Explicitly rejected / not used (and why)
- **Amplify Gen 2 backend** — TypeScript-first, AppSync GraphQL, one table per model, Python only via CDK custom functions. We use our own REST backend instead. (Amplify is used **only** for hosting + auth library.)
- **Amplify DataStore** — legacy, not in Gen 2; build offline cache ourselves.
- **Aurora Serverless v2** — ~$20–45/month at this usage, ~15s resume from auto-pause.
- **Postgres (Neon)** — was recommended for SQL reporting, but DynamoDB chosen due to developer expertise.
- **Serverless Framework v4** — free for orgs < $2M revenue but requires login/access key; prefer AWS-native tools.
- **SST** — nice DX but TypeScript config; noted as a possible alternative.
- **FastAPI + Mangum Lambdalith** — not used; one Powertools-based Lambda per resource instead.
- **AWS CDK** — SAM chosen for simplicity.
- **OpenAPI spec / generated TS client** — not now; frontend types written by hand to mirror the Pydantic models. Can be added later (each Powertools resolver can emit a spec via `get_openapi_json_schema()`; merge them with a small script, then `openapi-typescript`).
- **Native app** — PWA is enough unless background GPS tracking, built-in offline maps or app store presence become requirements.

## Data model notes (DynamoDB, to be designed)
- Access patterns: member profile + their activities; activity + its participants; admin lists; inactive members.
- Sketch: `PK=MEMBER#<id>`, `SK=ACTIVITY#<date>#<id>` for member's activities; GSI inverting keys for activity → participants.
- Keep a `last_activity_date` attribute on each member item, updated on every activity write; inactive report = scan/GSI query (scan is fine at ~2,000 members).
- Participants may have a role (leader, participant) — useful for guide logbooks/certification.
- Offline writes (if added later): client-generated IDs (ULID) + `PutItem` with `attribute_not_exists(PK)` for idempotent retries; outbox queue in IndexedDB.

## Authorization model
- Member: read own profile and own activities.
- Guide/admin: create/edit activities, add participants.
- Admin: manage members, run reports.
- Enforce in Lambda using the identity (`sub`, groups) from the Cognito JWT.

## Cost expectations (~2,000 users, ~200k API calls/month)
- Lambda, DynamoDB, CloudFront, Cognito: within always-free tiers.
- API Gateway HTTP API: ~$1 per million calls (no free tier for AWS accounts created after 15 July 2025) → cents/month.
- Total AWS ≈ €0–2/month + domain (~€10–15/year). ~$10/month only at ~8–10M calls/month.
- **Avoid:** Lambdas in a VPC (NAT Gateway ~$30+/month), Secrets Manager (use SSM Parameter Store), infinite CloudWatch log retention, storing full-size photos (resize on upload).
- Set an AWS Budget alert (~€5) and API Gateway throttling.

## PWA / offline gotchas (for when offline is added)
- iOS Safari may evict storage after ~7 days of non-use unless installed to home screen; call `navigator.storage.persist()`.
- Cognito access tokens expire (1h default); show cached data offline, refresh token when online (refresh token 30 days default).
- Clear IndexedDB on logout; cache only the member's own data.
- Don't build offline maps; cache GPX files and let users open them in their own map apps.
- Amplify Hosting: SPA rewrite to `/index.html`; sensible cache headers for `sw.js` and `manifest.webmanifest`.

## Plan / phases
1. **Skeleton**: repo, SAM, Cognito, one API route, React app on Amplify Hosting with login.
2. **Core CRUD**: members, activities, participants; admin/guide editing; members read own data. (Start with admin-only data entry.)
3. **Offline reading** (deferred): PWA + TanStack Query persisted to IndexedDB.
4. **Extras**: inactive-member report (EventBridge → Lambda → SES), GPX uploads, emails.

## Open decisions
- UI kit: Mantine vs shadcn/ui vs keep plain CSS (current frontend uses plain CSS).
- Exact DynamoDB key design and GSIs.
- Offline support (reads, possibly writes) — deferred.
