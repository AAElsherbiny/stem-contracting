# Database

The site uses one MongoDB database, hosted on MongoDB Atlas. The connection string is `MONGODB_URI` in `backend/.env`.

## Collections

| Collection | Contents | Defined in |
|---|---|---|
| `adminprojects` | Every project on the site | `backend/models/AdminProject.js` |
| `sitecontents` | One record with the site settings | `backend/models/SiteContent.js` |
| `inquiries` | Messages from the contact and quote forms | `backend/models/Inquiry.js` |
| `siteMedia.files`, `siteMedia.chunks` | Photos and the logo (GridFS) | `backend/repositories/mediaRepository.js` |

### `adminprojects`

| Field | Meaning |
|---|---|
| `slug` | Identifies the project in its web address. Set from the name when created, and never changed. |
| `title`, `category`, `place`, `client`, `duration` | Shown on the site |
| `text` | Scope of work |
| `overview`, `highlights` | Optional extra text for the project page |
| `photos` | IDs of files in `siteMedia`, with the cover first |
| `country`, `type`, `featured` | Only used by the filters of `/api/projects`. They cannot be edited in the admin panel. |
| `createdAt` | Sets the order on the site, newest first, until an order is saved in the admin panel |

### `sitecontents`

| Field | Meaning |
|---|---|
| `key` | Always `site` |
| `slider` | Home slider photo IDs |
| `story` | Two photo IDs, large then small. `null` means no photo. |
| `stats` | `visible`, and `items` with a `value` and `label` each |
| `logo`, `profile` | File IDs of the logo and the company profile |
| `services` | Every service, in order. Filled from `backend/data/services.js` the first time the site runs. |
| `serviceCategoryPhotos` | Photo ID list for each category name. Only the first photo is shown. |
| `company` | Company and contact details. Replaces `backend/data/company.js` once saved. |
| `copy` | Changed headings and texts, and `projectOrder` |
| `steps` | "How we work" steps. Not shown on the site at the moment. |

### `inquiries`

`name`, `email`, `phone`, `serviceType`, `message`, `createdAt` and `status`. The status is `new`, `contacted` or `closed`. New messages are `new`, and nothing in the site changes it, so it can only be updated in Atlas.

## Logo and company profile

Change these in the admin panel: the logo in the **Home page** tab, and the PDF in the **STEM Profile** tab. The old file is deleted.

## Deleting data

Delete projects and photos in the admin panel, not in Atlas. The admin panel also removes the files, while Atlas would leave them behind or break a project's photos. Deleting in Atlas cannot be undone.

**Careful:** `npm run content:clean-samples` in `backend/` was written to remove old sample projects. It also clears the statistics bar every time it runs.

## Backups

There is no automatic backup. Make one before any large change, with [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/):

```sh
mongodump --uri="<MONGODB_URI>" --out="<folder outside the repository>"
```

To restore into an empty database:

```sh
mongorestore --uri="<MONGODB_URI>" "<that folder>"
```

Backups contain names, emails and phone numbers. Keep them private and never commit them.
