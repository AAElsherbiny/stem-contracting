# Development

## Requirements

- Node.js 22.12 or newer
- Git
- A MongoDB database, for projects, the contact form and the admin panel

## Set up

```sh
git clone git@github.com:AAElsherbiny/stem-contracting.git
cd stem-contracting
git switch devel

cd backend
npm install
cp .env.example .env

cd ../frontend
npm install
```

The frontend needs no `.env` file locally.

## Run

Use two terminals:

```sh
cd backend
npm start
```

```sh
cd frontend
npm run dev
```

- Website: http://localhost:5173
- Admin panel: http://localhost:5173/admin/login
- API: http://localhost:5000/api/health

The frontend reloads when you save. `npm start` in the backend does not, so restart it after a change.

### With make (Linux)

`make install` installs everything and `make` starts both, with automatic backend restarts. Run `make help` for the full list. These commands need `bash` and `fuser`, so they do not work on a normal Windows setup. The same goes for `npm run dev` in `backend/`.

## Backend settings

Settings are read from `backend/.env` when the backend starts. Never commit this file.

| Variable | Purpose |
|---|---|
| `PORT` | API port. Default `5000`. Not used by the live site. |
| `CLIENT_ORIGIN` | Websites allowed to call the API from another address, separated by commas, without a trailing slash |
| `TRUST_PROXY` | `1` if the API runs behind one reverse proxy, otherwise `0` |
| `MONGODB_URI` | MongoDB connection string |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Mail server for inquiry notifications |
| `MAIL_FROM` | Sender of the notifications |
| `COMPANY_EMAIL` | Who receives them |
| `ADMIN_EMAIL` | Admin sign-in email |
| `ADMIN_PASSWORD_HASH` | Generated password hash |
| `ADMIN_TOKEN_SECRET` | Random text of at least 32 characters that signs admin sessions |

Email is optional, but set either all of the email variables or none of them. The backend does not start with only some, or with an invalid `PORT`, `CLIENT_ORIGIN` or `TRUST_PROXY`.

| Missing | Effect |
|---|---|
| `MONGODB_URI` | The site runs without projects. The projects API, forms and editing return `503`. |
| Email settings | Inquiries are saved, but nobody is notified |
| Admin settings | Admin sign-in returns `503` |

The frontend has one optional variable, `VITE_API_BASE_URL`. It is only needed if the API is hosted at a different address from the website, and it is read when the site is built.

### Database access

**Use a separate database for development.** If your `MONGODB_URI` is the same as the live site's, everything you change in the local admin panel changes the live site.

Atlas only accepts connections from allowed IP addresses. Add yours in Atlas under **Network Access**.

For a new, empty database, create the site settings record once. The admin panel does not allow editing without it:

```sh
cd backend
npm run content:import
```

It changes nothing if the record already exists.

### Admin account

There is one admin account. To set its password:

1. In `backend/`, run `npm run admin:hash` and enter a password of at least 14 characters.
2. Put the result in `ADMIN_PASSWORD_HASH`, and set `ADMIN_EMAIL`.
3. Set `ADMIN_TOKEN_SECRET`. You can generate one with:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Restart the backend.

Changing `ADMIN_TOKEN_SECRET` signs everyone out.

## Tests

```sh
cd backend
npm test
```

The tests need no database or email account. They cover settings, project filters, inquiries and the HTTP endpoints. The frontend has no tests, so check that it builds with `npm run build`.

**Known failure:** `uses safe local defaults` in `backend/test/config.test.js` expects one default origin, but `backend/config/env.js` now has six.

## Branches

`devel` is the working branch, and the live site is updated from it. `main` does not contain the website. Name branches by area or purpose, such as `frontend/...`, `backend/...`, `feature/...` or `docs/...`.
