# Admin guide

How to edit the website from the admin panel.

Changes are saved to the live database and appear on the website straight away. There is no draft mode and no undo.

## Sign in

1. Open https://www.stem-contracting.com/admin/login. The page is not linked from the website.
2. Enter the admin email and password.

You stay signed in for up to four hours, or until you close the browser tab. After 10 attempts in 15 minutes, sign-in is blocked until the 15 minutes are over.

If saving fails with "Admin sign-in is required", your session has ended. Sign in again.

## Projects

Open the **Projects** tab.

**Add a project:** select **+ New project**, fill in the form and select **Publish project**. The name, category, scope of work and at least one photo are required.

**Edit a project:** select **Edit**, make your changes and select **Save changes**. Nothing is saved until then, including photo changes.

**Delete a project:** select **Delete** and confirm. Its photos are deleted too.

| Field | Where it appears |
|---|---|
| Project name | Everywhere the project is shown |
| Category | The filter buttons on the Projects page. Choose **+ Add new category…** to create one. |
| Client, Location, Duration | The project's details |
| Scope of work | The project card, and the project page |
| Overview | The project page, as the main text |
| Highlights | The project page, as a list. Write one per line. |

Good to know:

- The first photo is the cover. New photos are added at the end, so to change the cover, remove the photos before the one you want and add them again.
- The newest projects come first. The order cannot be changed.
- Two projects cannot have the same name.
- Renaming a project does not change its web address, so existing links keep working.

## Home page

Open the **Home page** tab.

- **Home slider photos:** one slide per photo. Without photos, a line drawing is shown. Landscape photos look best.
- **Statistics bar:** numbers such as "50+ Projects". Tick **Show the bar on the home page**, then select **Save statistics**. Up to 12 are kept.
- **"Our story" photos:** the two pictures beside the company text. The large one is also used on the About page.

## Photos

JPG, PNG, WEBP, GIF and AVIF files up to 25 MB each are accepted. Files are not made smaller automatically, so photos of about 2000 pixels wide, under 1 MB, keep the site fast.

## What the admin panel cannot change

Ask a developer to change these:

| Content | Where it is |
|---|---|
| Company name, story, vision, mission, values, phone numbers, emails, offices | `backend/data/company.js` |
| Services and their descriptions | `backend/data/services.js` |
| Logo and the STEM Profile PDF | The database ([details](database.md#logo-and-company-profile)) |
| Business card pages (`/card/...`) | `production/cards/` |
| Browser and Google icon, site description | `frontend/public/`, `frontend/index.html` |

## Contact messages

Messages from the contact and quote forms are saved in the database, and also emailed if email is set up. There is no page for them in the admin panel. To read them, open the `inquiries` collection in MongoDB Atlas.
