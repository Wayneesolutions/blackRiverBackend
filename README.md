# Logistiq / Black River – Backend

Express + MongoDB (Mongoose) + Socket.IO API for the Logistiq trucking portal (portal.logistiqinnovations.ca).
Frontend lives in a separate repo: `Wayneesolutions/blackRiverFrontend`.

---

## 1. Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | **20.19 or newer** (tested on 22) | set in `package.json` → `engines` |
| npm | comes with Node | use `npm ci`, not `npm install`, so you get the locked versions |
| MongoDB | 6 or 7 | a local install, Docker, or a free Atlas cluster |
| Git | any | |

Optional: Docker, so you can run MongoDB with a single command (see step 3).

---

## 2. Install

```bash
git clone https://github.com/Wayneesolutions/blackRiverBackend.git
cd blackRiverBackend
npm ci
```

---

## 3. Start MongoDB locally

Pick one:

```bash
# Docker (easiest)
docker run -d --name logistiq-mongo -p 27017:27017 mongo:7

# or a local MongoDB install → it already listens on mongodb://127.0.0.1:27017
```

Or use your own MongoDB Atlas dev cluster. **Never point local development at the production database.**

---

## 4. Create `.env`

Create a `.env` file in the project root. It is git-ignored, so never commit it.

### Minimum to boot locally

The server **crashes on startup** if any of these are missing. Dummy values are fine for local work:

```env
PORT=3000
NODE_ENV=development

# Which DB is used: NODE_ENV=production → DB, anything else → DB1
DB1=mongodb://127.0.0.1:27017/logistiq
DB=

JWT_SECRET=any-long-random-string

# Required at startup (multer-s3 throws "bucket is required" without it)
AWS_S3_BUCKET_NAME=dummy-local-bucket
AWS_BUCKET_NAME=dummy-local-bucket
AWS_REGION=us-east-1

# Required at startup (Stripe throws "Neither apiKey nor config.authenticator provided")
STRIPE_SECRET_KEY=sk_test_dummy
STRIPE_WEBHOOK_SECRET=whsec_dummy

# Used to build links in emails (reset password, invites)
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
BASE_URL=http://localhost:3000
```

With dummy values the app runs and you can log in and use most screens. **File uploads, payments, emails and AI only work once you add real (test) keys** from the list below.

### Full variable list

| Variable | Used for | Needed locally? |
|---|---|---|
| `PORT` | API port (no default, so always set it) | **Yes** |
| `NODE_ENV` | `development` / `production`; also picks the DB | **Yes** |
| `DB1` | MongoDB URI used when NOT production | **Yes** |
| `DB` | MongoDB URI used in production | Prod only |
| `MONGODB_URI` / `MONGO_URI` | Used only by some scripts in `scripts/` | For scripts |
| `JWT_SECRET` | Signing login tokens | **Yes** |
| `AWS_S3_BUCKET_NAME`, `AWS_BUCKET_NAME` | S3 bucket for documents/uploads | **Yes** (dummy OK) |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | S3 access | For uploads |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments and subscriptions (see `docs/STRIPE_WEBHOOK_SETUP.md`) | **Yes** (dummy OK) |
| `ENABLE_SELF_SERVICE_CHECKOUT` | Toggle self-serve Stripe checkout | Optional |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL` | Outgoing email (see `EMAIL_SETUP.md`) | For email |
| `CONTACT_INQUIRY_EMAIL` | Where website contact-form leads are sent | Optional |
| `CLIENT_URL`, `FRONTEND_URL`, `BASE_URL` | Links in emails and invoices | Recommended |
| `GOOGLE_MAPS_API_KEY` | Maps, directions, places (see `TEST_CONFIG_ENDPOINT.md`) | For maps |
| `OPENCAGE_API_KEY` | Geocoding | For maps |
| `OPENAI_API_KEY` | AI chat and document validation (see `OPENAI_SETUP.md`) | For AI |
| `GEOTAB_USERNAME`, `GEOTAB_PASSWORD`, `GEOTAB_DATABASE`, `GEOTAB_API_URL` | Geotab telematics (see `GEOTAB_SETUP.md`) | Optional |
| `GEO_TAB_USER_NAME`, `GEO_TAB_PASSWORD`, `GEO_TAB_DB` | Older Geotab variable names, still read in one place | Optional |
| `SAMSARA_API_TOKEN`, `SAMSARA_API_BASE_URL` | Samsara telematics | Optional |
| `THERMOKING_API_KEY`, `THERMOKING_API_SECRET`, `THERMOKING_API_BASE_URL`, `THERMOKING_API_VERSION` | Thermo King reefer data | Optional |
| `MANIFEST_API_KEY` | Manifest integration | Optional |
| `COMPANY_TIMEZONE` | Timezone for cron jobs/reports | Optional |
| `TEST_COMPANY_ID` | Used by test scripts only | Optional |

> 🔑 Ask the project lead for real **test/dev** keys. Never paste production keys into chat or commit them.

---

## 5. Run

```bash
npm start          # runs nodemon index.js and restarts on file changes
```

You should see:

```
✅ Server connected on http://0.0.0.0:3000
mongoDB connected to development ✅
```

- API base: `http://localhost:3000/api/v1`
- Swagger docs: **http://localhost:3000/api/v1/api-docs**
- Socket.IO: `http://localhost:3000/socket.io/`

Cron jobs (document status, odometer, services, maintenance checks, cleanup) start automatically with the server. They run at fixed UTC times, so they don't interfere with local work.

---

## 6. First login (empty database)

A fresh database has no users. Create them in this order.

**a) First Super Admin.** This endpoint is open only while no super admin exists:

```bash
curl -X POST http://localhost:3000/api/v1/superadmin/create \
  -H "Content-Type: application/json" \
  -d '{"name":"Local Admin","email":"superadmin@local.test","password":"Test@12345"}'
```

Then log in on the frontend at `http://localhost:5173/superadmin/login`.

**b) Subscription plans.** Seed them so company sign-up and billing work:

```bash
DB=mongodb://127.0.0.1:27017/logistiq node scripts/seedPlans.js
```

**c) A company admin.** Register through the frontend at `http://localhost:5173/register` (`POST /api/v1/admin/register`), then log in at `http://localhost:5173/`.

**Demo data (optional).** `scripts/` has generators such as `createDemoDriverLoads.js`, `createDemoLoadsWithWaypoints.js`, `createDemoNotifications.js` and `createSampleExpiringDocuments.js`. Read the top of each script before running it. Most read `MONGODB_URI`/`MONGO_URI` (or `DB`) and some need a company ID.

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/logistiq node scripts/listCompanies.js
```

---

## 7. Common problems

| Error | Fix |
|---|---|
| `Error: bucket is required` | Set `AWS_S3_BUCKET_NAME` (a dummy value is fine locally) |
| `Neither apiKey nor config.authenticator provided` | Set `STRIPE_SECRET_KEY` (a dummy `sk_test_...` is fine locally) |
| Server starts on a random port or `undefined` | `PORT` is missing from `.env` |
| `Cannot call vehicles.find() before initial connection is complete` | MongoDB isn't running, or `DB1` is wrong. Note that `NODE_ENV=production` uses `DB`, not `DB1` |
| `DB Connection ERROR` / timeout after 30s | Check that MongoDB is up (`docker ps`). For Atlas, whitelist your IP |
| Uploads fail with `InvalidAccessKeyId` / `403` | Real AWS keys are needed for uploads. Run `node scripts/checkS3Config.js` to check |
| `npm ci` fails building `canvas` | Install the system libraries. Ubuntu: `sudo apt install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`. macOS: `brew install pkg-config cairo pango libpng jpeg giflib librsvg` |
| Windows firewall blocks phone/driver app from reaching port 3000 | Run `scripts/allow-port-3000.ps1` as admin |
| `E11000 duplicate key` on startup | Old indexes. `config/mongoConnection.js` drops known bad ones automatically. Restart once |

---

## 8. Deploy (production: AWS EC2)

- Instance: `i-0e92973d9d4328fa7` ("logistiqinnovation", us-east-1), user `ubuntu`, connect with EC2 Instance Connect
- Backend code: `~/logistiqbackend` (process managed by **PM2**)
- Frontend static files: `~/frontend/dist`, served from the **`dist.zip` committed in this backend repo**

```bash
cd ~/logistiqbackend
git pull origin main
npm ci                       # only if package-lock.json changed
pm2 restart all --update-env

# frontend
cd ~/frontend
sudo rm -rf dist
sudo unzip -o ~/logistiqbackend/dist.zip -d ~/frontend/dist
```

Logs: `pm2 logs`. After deploying, hard refresh the browser (Ctrl+Shift+R).

How to build `dist.zip` is explained in the frontend repo's README.

---

## 9. Project layout

```
index.js          entry point (HTTP server, Socket.IO, DB connect)
app.js            Express app, middleware, route mounting, cron jobs
config/           env config, Mongo connection, AWS S3 client
routes/           route files mounted under /api/v1/...
controllers/      request handlers (grouped: driver/, user/, fleet/, hr/ ...)
models/           Mongoose schemas
services/         email, S3/PDF, OpenAI, Geotab/Samsara/ThermoKing, sockets
jobs/             node-cron jobs
middleware/       auth, roles, uploads, logging
scripts/          one-off seed, fix and demo-data scripts
docs/             API guides, handover notes, Stripe/S3 setup
swagger/          Swagger config
```

Other docs: `EMAIL_SETUP.md`, `GEOTAB_SETUP.md`, `OPENAI_SETUP.md`, `docs/STRIPE_WEBHOOK_SETUP.md`, `docs/S3_CORS_CONFIG.md`, `docs/swagger-complete-guide.md`.
