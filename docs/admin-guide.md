# Admin guide

How to edit the website from the admin panel.

Changes are saved to the live database and appear on the website straight away. There is no draft mode and no undo.

Each tab follows the same order as the page it edits.

## Sign in

1. Open https://www.stem-contracting.com/admin/login. The page is not linked from the website.
2. Enter the admin email and password.

You stay signed in for up to four hours, or until you close the browser tab. After 10 attempts in 15 minutes, sign-in is blocked until the 15 minutes are over.

If your session ends while you are editing, a sign-in box opens. Sign in there and save again: what you typed is kept.

## Saving

- **You have unsaved changes** is shown beside the save button until you save. **Discard changes** goes back to the saved version.
- Leaving with unsaved changes asks you first.
- Photos, the logo and the PDF are saved as soon as you choose them, except in a project's form.
- Red buttons delete permanently, and ask you to confirm.
- Titles are shown with a capital on every word, however you type them.
- **View page** opens the public page in a new tab, so you can check the result.

## Projects

Open the **Projects** tab.

**Add a project:** select **+ New project**, fill in the form and select **Publish project**. The name, category, scope of work and at least one photo are required.

**Edit a project:** select **Edit**, make your changes and select **Save changes**. Nothing is saved until then, including photo changes.

**Hide a project:** select its green **Shown** button. It leaves the website straight away, but stays in this list with its photos and its place in the order. The button turns red and reads **Hidden**; select it again to bring the project back. While it is hidden, links to its page show “not found”.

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
- To change the order, drag projects or use the arrows, then select **Save project order**. It applies across the site. Projects added later go last until you move them. If you never saved an order, the newest come first.
- Project cards shorten long text: two lines for the name and three for the scope of work. The project page shows all of it.
- Two projects cannot have the same name.
- Renaming a project does not change its web address, so existing links keep working.

## Home page

Open the **Home page** tab.

- **Logo:** upload, replace or remove it.
- **Main heading and text:** shown over the slider photos. Select **Save heading and text**.
- **Slider photos:** one slide per photo. Without photos, a line drawing is shown. Landscape photos look best.
- **Slide time:** how many seconds each photo stays before the next one. Select **Save slide time**. Enter 0 to stop the automatic change. Visitors whose device asks for reduced motion change photos by hand.
- **Statistics:** numbers such as "50+ Projects". Tick **Show on the home page**, then select **Save statistics**. Up to 12 are kept.

## Services

Open the **Services** tab. These services are also the options in the contact form.

- **Add, edit or delete** a service with the buttons. The name and category are required, and two services cannot have the same name.
- **Change the order:** drag services or use the arrows, then select **Save service order**.
- **Category photos:** one photo per category, shared by all its services. Without one, a line drawing is shown.
- **Rename a category:** edit each of its services and choose **+ Add new category…** for the first one, then the new name for the rest. The photo moves when the last service has the new name.

## About

Open the **About** tab to change the two story photos, the company name, tagline, story, vision, mission, values, reasons to choose the company, and the section headings. Photos are saved as soon as you choose them. For the text, select **Save About page**.

## Contact

Open the **Contact** tab to change offices, phone numbers, WhatsApp and email addresses, then select **Save contact information**. Write the WhatsApp number with its country code, such as +20, so the link opens a chat. All of them appear on the Contact page. The bottom of every page shows the offices, the first two phone numbers and the first email. This does not change where form messages are emailed.

## STEM Profile

Open the **STEM Profile** tab to upload, replace or remove the company profile PDF, up to 25 MB. It opens from **STEM Profile** in the menu.

## Photos

JPG, PNG, WEBP, GIF and AVIF files up to 25 MB each are accepted. Files are not made smaller automatically, so photos of about 2000 pixels wide, under 1 MB, keep the site fast.

## What the admin panel cannot change

Ask a developer to change these:

| Content | Where it is |
|---|---|
| Button, form and menu wording | The page's file in `frontend/src/` |
| Business card pages (`/card/...`) | `production/cards/` |
| Browser and Google icon, site description | `frontend/public/`, `frontend/index.html` |

## Contact messages

Messages from the contact form are saved in the database, and also emailed if email is set up. There is no page for them in the admin panel. To read them, open the `inquiries` collection in MongoDB Atlas.
