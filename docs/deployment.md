# Deployment and operations

## How the live site runs

The live site runs on the company's Windows PC, from `C:\stem-contracting-production`. That folder is separate from this repository, so working on the code does not affect the live site.

| In the production folder | Comes from |
|---|---|
| `backend/`, `site/` | The backend, and the built frontend |
| `server.js`, `certificate.js`, `ecosystem.config.js`, `cards/`, `card-assets/` | `production/` in this repository |
| `version.txt` | The commit and branch that are live |
| `backend/.env` | Live settings and secrets. Kept on every update. |
| `ssl/` | Certificate and private key. Kept on every update. |
| `logs/` | Logs. Kept on every update. |

PM2 keeps `server.js` running under the name `stem-contracting`. It serves the website, the API and the business cards on port 443, and sends visitors from port 80 to HTTPS.

The site depends on:

- **The PC being on, with its Windows user signed in.** `worl.bat` in that user's Startup folder starts the site at sign-in. After a restart, the site stays down until someone signs in.
- **The router** sending ports 80 and 443 to the PC.
- **The domain** pointing to the office's public IP address.
- **MongoDB Atlas** allowing that same IP address under **Network Access**.

## Update the live site

Commit and merge your changes first. Then, on the server:

```sh
cd D:\stem-website\stem-contracting
git switch devel
git pull
node scripts/update-production.js
```

The command builds the latest commit of the branch you are on, copies it to production and restarts the site, with a few seconds of downtime.

- It stops if there are uncommitted changes.
- If the build fails, the live site is not touched.
- It restarts the site only if it was already running.

Then open the site and check that it works.

### Undo an update

Undo the change in Git, then update again:

```sh
git revert <commit>
node scripts/update-production.js
```

Push the revert too. This does not undo changes in the database.

## Everyday commands

On the server's PowerShell, use `pm2.cmd` if `pm2` is blocked.

| Task | Command |
|---|---|
| See if the site is running | `pm2 status` |
| Restart it | `pm2 restart stem-contracting` |
| See recent logs | `pm2 logs stem-contracting --lines 50` |
| Start it if it is missing from the list | `cd C:\stem-contracting-production`, then `pm2 start ecosystem.config.js` and `pm2 save` |
| See what is live | Open `version.txt` in the production folder |

## Change a live setting

Edit `C:\stem-contracting-production\backend\.env`, then run `pm2 restart stem-contracting`. The variables are explained in [Development](development.md#backend-settings).

`CLIENT_ORIGIN` and the ports are set in `production/ecosystem.config.js` instead, which overrides `.env`. Change them there and update the live site.

## HTTPS certificate

The certificate comes from Let's Encrypt, is free and lasts 90 days. The site renews it when fewer than 30 days are left. It checks one minute after starting and then every 12 hours, and uses the new certificate without a restart. No administrator rights are needed.

To check it, or to renew it if needed:

```sh
cd C:\stem-contracting-production
node certificate.js
```

`node certificate.js --force` renews it early. Use it only when necessary, because Let's Encrypt limits how many certificates a domain can get each week.

If renewal fails, look for `Certificate renewal failed` in `logs/error.log`. The usual cause is that port 80 cannot be reached from the internet.

The domain names are listed at the top of `production/certificate.js`.

## Business cards

Each file in `production/cards/` is one card, and its name is its address: `ahmed-saad.html` is `/card/ahmed-saad`. Edit, add or delete files there, then update the live site. Cards use only lowercase letters, numbers and hyphens in their names.

Printed QR codes point to these addresses, so do not rename a card that is in use.

## Troubleshooting

| Problem | Check |
|---|---|
| The site does not open | Is the PC on and signed in? Run `pm2 status`, then look at `logs/error.log`. |
| It opens on the PC but not elsewhere | Router ports 80 and 443, and whether the office's public IP address has changed |
| It opens without projects, and shows the company name instead of the logo | The database is not connected. Look for `Database connection failed` in `logs/error.log`, and check the allowed IP address in Atlas. |
| "The site content could not be loaded" | The API failed or took longer than 6 seconds. Restart the site and check the logs. |
| Certificate warning | Run `node certificate.js` in the production folder and read the message |
| Forms work but no email arrives | Look for `Inquiry notification delivery failed` in `logs/error.log`, then check the email settings. The messages are still in the database. After a connection problem, the site tries again after 30 seconds and after 5 minutes before it logs this. |
| Admin sign-in says it is not configured | The three `ADMIN_` variables in the production `.env` |
| The update command refuses to run | Run `git status` and commit your changes |

## Move to another server

1. Install Node.js 22.12 or newer, Git and PM2 (`npm install -g pm2`), and clone this repository.
2. Copy `backend/.env` and the `ssl/` folder from the old production folder into the new one.
3. Allow the new server's IP address in Atlas.
4. Run `node scripts/update-production.js`. To use a different folder, set the `PRODUCTION_DIR` environment variable. The command then leaves PM2 alone, so restart the site yourself after each update.
5. Point the domain, and ports 80 and 443, to the new server.
6. In the production folder, run `pm2 start ecosystem.config.js` and `pm2 save`, and set PM2 to start with the computer.

`server.js` does not start without a certificate in `ssl/`, so copy that folder before the first start.

## The previous website

The website used until December 2026 is in `C:\stem-app-production`, with its own database in `data/stem.db`. It is stopped. Keep it until you are sure nothing from it is needed.
