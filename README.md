# STEM Contracting website

The website of STEM Contracting: https://www.stem-contracting.com

It shows the company's services, projects and contact details, takes inquiries through a form, and has an admin panel for editing its content.

## Documentation

| Document | Read it to |
|---|---|
| [Admin guide](docs/admin-guide.md) | Edit projects, services, texts, photos and contact details. No coding needed. |
| [Development](docs/development.md) | Run the site on your computer, configure it and test it |
| [Architecture](docs/architecture.md) | Understand how the parts fit together and where to change things |
| [Database](docs/database.md) | See what is stored in MongoDB, and back it up |
| [API reference](docs/api.md) | Look up every endpoint |
| [Deployment and operations](docs/deployment.md) | Update the live site, renew the certificate, fix problems |
| [Repository contracts](docs/backend-repository-contracts.md) | Change the backend's data access code |

## Built with

| Part | Technology |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Vite 7 |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas with Mongoose. Photos are stored in GridFS. |
| Hosting | One Node.js process on the company's Windows PC, managed by PM2 |
| HTTPS | Let's Encrypt, renewed by the site itself |

## Quick start

You need Node.js 22.12 or newer.

```sh
cd backend
npm install
cp .env.example .env
npm start
```

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Projects and the admin panel need a database: see [Development](docs/development.md).

## Folders

| Folder | Contents |
|---|---|
| `frontend/` | The React website and admin panel |
| `backend/` | The API |
| `production/` | Files used only by the live site: HTTPS server, certificate renewal, PM2 settings and business card pages |
| `scripts/` | Update command for the live site, and a development helper |
| `docs/` | Documentation |
| `figma/` | The exported design and its change log |

## Making a change

1. Create a branch from `devel`.
2. Make the change, then run the tests and build: `npm test` in `backend/`, `npm run build` in `frontend/`.
3. Commit, push and merge into `devel`.
4. On the server, update the live site from the repository root:

   ```sh
   git switch devel
   git pull
   node scripts/update-production.js
   ```

Never edit the production folder directly, so the live site is never ahead of the repository. The only exception is its `backend/.env`.

## Keep out of Git

- `.env` files. They hold the database, email and admin secrets.
- The `ssl/` folder. It holds the certificate's private key.
- Database backups. They contain people's contact messages.
