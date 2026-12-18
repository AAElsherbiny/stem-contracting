# stem-contracting

## Backend (Node.js + Express)

### Backend structure
The API is split into four layers so HTTP handling, business rules and storage can evolve independently:

- `routes/` maps HTTP methods and paths to controllers and applies route middleware.
- `controllers/` translates request data into service calls and formats HTTP responses.
- `services/` contains filtering, validation and application workflows.
- `repositories/` provides the data access boundary for static catalog data and MongoDB models.
- `data/` contains the current company and service content. Projects are stored in MongoDB.

When adding an endpoint, keep its route thin, put request/response handling in a controller, business rules in a service, and persistence in a repository.

Repository operations and their return/error contracts are documented in [docs/backend-repository-contracts.md](docs/backend-repository-contracts.md). Endpoint request and response details are in [docs/api.md](docs/api.md).

### Run locally
Install both applications and start the API and web client together from the repository root:

```sh
make install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
make
```

Open `http://localhost:5173`. Press Ctrl+C to stop both servers. You can also start them separately with `make backend` and `make frontend`.

For inquiry submissions and content editing, set `MONGODB_URI` in `backend/.env`. To enable the admin account, generate a password hash with `cd backend && npm run admin:hash`, set `ADMIN_EMAIL`, paste the generated value into `ADMIN_PASSWORD_HASH`, and set `ADMIN_TOKEN_SECRET` to a random secret of at least 32 characters. The admin page is at `/admin/login`. To initialize an empty site settings record in MongoDB, run `make import-content` after setting `MONGODB_URI`; add approved content through the admin panel.

The frontend API client uses the Vite `/backend-api` proxy locally, so it works if Vite selects another free port. In production, set `VITE_API_BASE_URL` to the deployed API base URL and configure the backend's `CLIENT_ORIGIN` to the frontend origin. Public project, service, and company catalog reads require the API; the frontend does not substitute local sample content when the API is unavailable. Inquiry submissions require the API and MongoDB.

### Update production
The live site runs from its own folder on the server, `C:\stem-contracting-production`, not from this repo. Make every change in the repo first, never directly in the production folder, so production is never ahead of the repo.

1. Commit your changes.
2. On the server, from the repository root, run:

```sh
node scripts/update-production.js
```

(`make production` does the same where `make` is installed.)

The command builds the latest commit of the branch you are on and copies it to production. It stops if there are uncommitted changes, and if the build fails the production folder stays as it was. If the site is running in PM2 it is restarted, with a few seconds of downtime; if not, it is left stopped. `version.txt` in the production folder shows the deployed commit.

Files used only in production (the HTTPS server, PM2 settings and business card pages) are in `production/`. The production `backend/.env`, `ssl/` and `logs/` are kept on every update and must never be committed. To change a production setting, edit `backend/.env` in the production folder and run `pm2 restart stem-contracting`.

### HTTPS certificate
The live site renews its own free Let's Encrypt certificate when less than 30 days are left. No administrator rights are needed, but ports 80 and 443 must reach the server. Results are in `logs/` in the production folder. To run the check by hand, from the production folder: `node certificate.js` (add `--force` to renew early; Let's Encrypt limits how often this can be done).

### Run backend tests
From `backend/`, run `npm test`. Tests use Node's built-in test runner and cover configuration validation, project rules, inquiry workflows, storage-unavailable behavior and HTTP endpoints. They do not require MongoDB or SMTP credentials.

### Environment variables
See `backend/.env.example` and `frontend/.env.example`. Startup checks `PORT` (integer 1–65535), `CLIENT_ORIGIN` (comma-separated HTTP(S) origins), and `TRUST_PROXY` (`0` or `1`). Admin login requires `ADMIN_EMAIL`, a `salt:hash` value in `ADMIN_PASSWORD_HASH`, and `ADMIN_TOKEN_SECRET` (at least 32 characters). Email settings are optional, but if any are supplied then SMTP host, port, credentials, sender and recipient must all be set. Never commit `.env`. Without `MONGODB_URI` the API runs, but no projects are shown, and the projects API, inquiry submission and content editing return `503`. Without email settings, inquiries are stored without attempting notification.

### Images
Project photos are stored in MongoDB (GridFS) and served at /api/media/<id>. Add, replace or remove them in the admin panel. Most current photos are cropped from the company brochure and are placeholders until the originals are available.

### API
| Method | Route | Purpose |
|---|---|---|
| GET | /api/health | Check the server is running |
| GET | /api/content | Public site content, managed projects, and media URLs |
| GET | /api/projects | List projects. Filters: category, country, type, featured=true, search |
| GET | /api/projects/filters | Values for the filter dropdowns |
| GET | /api/projects/:slug | One project |
| GET | /api/services | List services (optional ?category=) |
| GET | /api/company | Company info, contact details, partners |
| POST | /api/inquiries | Contact form |

### Inquiry endpoint
JSON body: name, email, phone, serviceType (must be a name from /api/services), message, plus a hidden input named `website` that must stay empty (anti-spam honeypot).
Responses: 201 {success, message} | 400 {success:false, errors:{field: message}} | 429 too many requests (5 per 15 min per IP).
`serviceType` must be exactly one of the `name` values from GET /api/services, otherwise the response is 400.

### Data models
- Project: id, slug, title, client, location (can be null), country, category, type, scope, duration, featured, images[]. Stored in MongoDB (`adminprojects`)
- Service: id, slug, name, category, description
- Inquiry (MongoDB): name, email, phone, serviceType, message, status (new/contacted/closed), createdAt

### Status
Implemented: Express server; public projects, services, company and site-content APIs; inquiry validation/storage/email; admin login and protected site-content editing; MongoDB/GridFS media storage; rate limiting and spam honeypot. `make import-content` initializes an empty site settings record without importing sample content. Live inquiry and admin flows require your MongoDB/admin settings; email delivery also needs SMTP settings.

### Next steps
1. End-to-end test of the contact form (database and email).
2. Deployment: set TRUST_PROXY=1 and CLIENT_ORIGIN to the frontend URL.
3. Deploy with the production MongoDB, admin secrets, `CLIENT_ORIGIN`, and `VITE_API_BASE_URL` configured.
4. Replace the brochure photos with the original ones.
