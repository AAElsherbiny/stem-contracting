# API reference

| Where | Base URL |
|---|---|
| Local | `http://localhost:5000` |
| Live | `https://www.stem-contracting.com` |

The website itself calls `/backend-api/...`, which is the same as `/api/...`.

Requests and responses are JSON, except image uploads and `/api/media/:id`.

## `GET /api/health`

Returns `200 { "status": "ok" }` when the server is running.

## `GET /api/content`

Returns the site logo/profile URLs, homepage slider and story photo URLs, statistics, service category photos, company details, text changes (`copy`) and projects. Everything here comes from MongoDB, except that `company` uses built-in defaults until it is saved. All image addresses are complete URLs.

`storageAvailable` is `false` when the database is not connected; `projects` is then empty. `configured` is `false` until the site settings record exists.

Each project has `id`, `slug`, `title`, `category`, `place`, `text`, `overview`, `client`, `duration`, `highlights`, `photos`, `hidden` and `editable`. Hidden projects are left out.

## `GET /api/media/:id`

Returns an image or file from the database, or `404` with code `MEDIA_NOT_FOUND`. Responses can be cached permanently, because a changed image gets a new ID.

## `GET /api/services`

Returns a JSON array of services in their saved order, each with `id` (text), `slug`, `name`, `category` and `description`. Until they are first saved, they come from `backend/data/services.js`.

## `POST /api/inquiries`

Accepts JSON:

```json
{
  "name": "Full Name",
  "email": "name@company.com",
  "phone": "+201028210104",
  "serviceType": "Material Supplies",
  "message": "Please contact me about a project.",
  "website": ""
}
```

`serviceType` must exactly match a `name` returned by `GET /api/services`. `website` is the spam honeypot and must remain empty.

| Status | Response |
|---|---|
| `201` | `{ "success": true, "message": "Your request was received. We will contact you soon." }` |
| `400` | `{ "success": false, "errors": { "field": "validation message" } }` |
| `429` | Rate limit reached (5 submissions per 15 minutes per IP). |
| `503` | `{ "success": false, "message": "Inquiry submission is temporarily unavailable. Please try again later.", "code": "INQUIRY_STORAGE_UNAVAILABLE" }` when MongoDB is disconnected. |

Valid submissions are stored before email notification is attempted. Email delivery is best effort and requires all SMTP and recipient settings to be configured.

## Admin content API

`POST /api/admin/auth/login` accepts `{ "email": "...", "password": "..." }` and returns a signed bearer token valid for four hours. Login is limited to 10 attempts per 15 minutes per IP address. Wrong details return `401` with code `INVALID_CREDENTIALS`. Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_TOKEN_SECRET` in the backend environment. Generate a password hash with `npm run admin:hash` from `backend/`.

All `/api/admin/content` routes, and the `/api/services` routes below, require `Authorization: Bearer <token>` and a connected MongoDB database. Without a valid token they return `401`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/admin/content` | The same as `GET /api/content`, plus the hidden projects |
| PUT | `/api/admin/content/stats` | Save homepage statistics |
| PUT | `/api/admin/content/site` | Save `company` and `copy` |
| POST / DELETE | `/api/admin/content/logo` / `logo/:id` | Replace or remove the logo |
| POST / DELETE | `/api/admin/content/profile` / `profile/:id` | Replace or remove the profile PDF |
| POST / DELETE | `/api/admin/content/service-categories/:category/photos` / `…/photos/:id` | Replace or remove a service category photo |
| POST | `/api/services` | Create a service |
| PUT / DELETE | `/api/services/:id` | Update or delete a service |
| PUT | `/api/services/order` | Save the order, sent as `{ "ids": ["1", "2"] }` |
| POST / DELETE | `/api/admin/content/slider` / `slider/:id` | Add or remove a slider image |
| PUT / DELETE | `/api/admin/content/story/:slot` / `story/:slot/:id` | Replace or remove a story image (slot 1 or 2) |
| POST | `/api/admin/content/projects` | Create a managed project |
| PUT / DELETE | `/api/admin/content/projects/:slug` | Update or delete a managed project |
| PUT | `/api/admin/content/projects/:slug/visibility` | Hide or show a project, sent as `{ "hidden": true }` |
| POST / DELETE | `/api/admin/content/projects/:slug/photos` / `projects/:slug/photos/:id` | Add or remove a project image |

To upload an image, send the file itself as the request body with its type in `Content-Type`. JPG, PNG, WEBP, GIF and AVIF files up to 25 MB are accepted. The profile must be a PDF, also up to 25 MB.

A service is sent as `{ "name": "...", "category": "...", "description": "..." }`. The name and category are required, and a name already in use returns `409`.

`PUT /api/admin/content/site` replaces `company` and `copy` completely, so send both in full. The limit is 100 KB. The saved project order is `copy.projectOrder`, a list of project IDs.

A project is sent as JSON. Only `title` is required:

```json
{
  "title": "Project name",
  "category": "Electrical",
  "place": "Alexandria",
  "client": "Client name",
  "duration": "6 months",
  "text": "Scope of work",
  "overview": "Longer description",
  "highlights": ["First highlight", "Second highlight"]
}
```

Creating a project returns `201 { "id": "<slug>" }`, or `409` with code `PROJECT_ALREADY_EXISTS` if the name is taken. An update replaces every field above, so send them all. It does not change whether the project is hidden.

Statistics are sent as `{ "visible": true, "items": [{ "value": "50+", "label": "Projects" }] }`, with at most 12 items.

## Shared server errors

Unexpected failures return `{ "success": false, "message": "Something went wrong. Please try again later." }`. Known service availability errors include a `code` field. Database and system error details are never returned.
