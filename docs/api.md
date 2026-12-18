# API reference

Base URL for local development: `http://localhost:5000`.

## `GET /api/health`

Returns `200 { "status": "ok" }` when the server is running.

## `GET /api/content`

Returns the site logo/profile URLs, homepage slider and story photo URLs, statistics, and projects. Managed projects and editable content are stored in MongoDB; images are stored in GridFS and served by `/api/media/:id`. The frontend merges its built-in snapshot for site settings until the initial content import or first edit creates the MongoDB content document.

## `GET /api/projects`

Returns a JSON array of project records from MongoDB, newest first. `images` holds `/api/media/:id` paths. Without a database connection, all `/api/projects` endpoints return `503`. All filters are optional and can be combined:

| Query | Behavior |
|---|---|
| `category` | Case-insensitive exact category match. |
| `country` | Case-insensitive exact country match. |
| `type` | Case-insensitive exact project type match. |
| `featured=true` | Returns featured projects only. Other values do not enable this filter. |
| `search` | Case-insensitive substring search across title, client, location and scope. |

## `GET /api/projects/filters`

Returns `{ "categories": string[], "countries": string[], "types": string[] }` for filter controls.

## `GET /api/projects/:slug`

Returns a project object, or `404 { "message": "Project not found" }`.

## `GET /api/services`

Returns a JSON array of services. Optional `category` is a case-insensitive exact match.

## `GET /api/company`

Returns the company profile object, including its story, values, contact details and partners.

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

`POST /api/admin/auth/login` accepts `{ "email": "...", "password": "..." }` and returns a signed bearer token valid for four hours. Login is rate limited. Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_TOKEN_SECRET` in the backend environment. Generate a password hash with `npm run admin:hash` from `backend/`.

All `/api/admin/content` routes require `Authorization: Bearer <token>` and a connected MongoDB database:

| Method | Route | Purpose |
|---|---|---|
| PUT | `/api/admin/content/stats` | Save homepage statistics |
| POST / DELETE | `/api/admin/content/slider` / `slider/:id` | Add or remove a slider image |
| PUT / DELETE | `/api/admin/content/story/:slot` / `story/:slot/:id` | Replace or remove a story image (slot 1 or 2) |
| POST | `/api/admin/content/projects` | Create a managed project |
| PUT / DELETE | `/api/admin/content/projects/:slug` | Update or delete a managed project |
| POST / DELETE | `/api/admin/content/projects/:slug/photos` / `projects/:slug/photos/:id` | Add or remove a project image |

Image uploads accept JPG, PNG, WEBP, GIF or AVIF files up to 25 MB. Existing local content can be imported once with `make import-content`; the command builds the frontend snapshot and stores its settings, projects, and images in MongoDB/GridFS. The importer refuses to overwrite existing content.

## Shared server errors

Unexpected failures return `{ "success": false, "message": "Something went wrong. Please try again later." }`. Known service availability errors include a `code` field.
