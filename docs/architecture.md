# Architecture

## Overview

```
Browser
  │
  ├── website files (React) ─── frontend/
  │
  └── /backend-api/* ────────── backend/ (Express)
                                  ├── projects, services, site settings, inquiries: MongoDB
                                  ├── starting company and services text: backend/data/
                                  ├── photos: MongoDB GridFS
                                  └── inquiry emails: SMTP
```

The frontend always calls `/backend-api/...`, which is passed to the backend as `/api/...`:

- **Locally**, the Vite development server on port 5173 forwards it to the backend on port 5000.
- **On the live site**, `production/server.js` serves both from one process on port 443.

Both use the same address for the website and the API, so no cross-origin setup is needed.

## Frontend

| Path in `frontend/src/` | Contents |
|---|---|
| `App.jsx` | All routes |
| `pages/` | One folder per page. `pages/Admin/` is the admin panel. |
| `components/layout/` | Header, footer and page frame |
| `components/ui/` | Shared pieces such as buttons, cards and form fields |
| `content/` | Loads the site content, and sends the admin panel's changes |
| `api/` | Inquiry form and admin sign-in requests |
| `components/useTitle.js` | Sets the browser tab title of each page |
| `data/siteData.js` | Menu links, and which drawing each category uses |
| `index.css` | Colors, fonts and text sizes from the design |

`ContentProvider` loads `/content` and `/services` once when the site opens. Pages read the result with `useContent()`. If either fails or takes longer than 6 seconds, an error is shown instead of the site.

Where there is no photo, `Blueprint` shows a line drawing. Where there is no logo, `Logo` shows the company name.

Titles are shown with a capital on every word by the `title-…` styles in `index.css`. The saved text is not changed.

### Pages

| Address | Page |
|---|---|
| `/` | Home |
| `/services` | Services. `?group=electrical` or `?group=civil` opens a group. |
| `/projects`, `/projects/:id` | Project list and project details. `?category=Electrical` filters the list. |
| `/about` | About |
| `/contact` | Contact details and form. The old address `/quote` leads here. `?service=` and a service name selects that service. |
| `/profile` | Placeholder, shown until a profile PDF is added |
| `/admin/login`, then `/admin/home`, `services`, `projects`, `about`, `contact` and `profile` | Admin panel |
| `/card/:name` | Business cards. Live site only, and not part of React. |

## Backend

Each request passes through four layers:

| Folder in `backend/` | Responsibility |
|---|---|
| `routes/` | Match the address and apply middleware |
| `controllers/` | Read the request and send the response |
| `services/` | Business rules and validation |
| `repositories/` | Read and write data |

Supporting folders:

| Folder | Contents |
|---|---|
| `models/` | MongoDB document definitions |
| `data/` | Starting company and services content, used until the admin panel saves changes |
| `middleware/` | Admin check, rate limit, spam trap and error handling |
| `config/` | Settings and database connection |
| `utils/` | Logging and email |
| `scripts/` | Command line tools |

To add an endpoint, keep the route thin, and put request handling in a controller, rules in a service and storage in a repository.

The backend starts without waiting for MongoDB and keeps retrying until it connects.

## Security

- **Admin sessions:** signing in returns a signed token, valid for four hours and kept in the browser tab. Every admin request is checked on the server. Passwords are stored only as a scrypt hash.
- **Rate limits, per IP address:** 5 form submissions and 10 sign-in attempts per 15 minutes.
- **Spam trap:** the forms have a hidden `website` field. If it is filled in, the sender sees a success message but nothing is saved.
- **Error messages:** visitors see only the site's own messages. Database and system details go to the log.
- **Uploads:** only image types, and a PDF for the company profile, are accepted, up to 25 MB.

## Where to change things

| To change | Edit |
|---|---|
| Projects, services, company and contact details, About text, home page, logo, profile PDF | Admin panel |
| Menu links | `frontend/src/data/siteData.js` |
| Colors, fonts and text sizes | `frontend/src/index.css` |
| Icons and site description | `frontend/public/`, `frontend/index.html` |
| Business cards | `production/cards/`, with their images in `production/card-assets/` |
| Form rules | `backend/services/inquiryValidation.js` |
| Inquiry email | `backend/utils/mailer.js` |
