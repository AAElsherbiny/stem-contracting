# Site content

Put files here, then reload the page. The admin panel (`/admin`) reads and writes the same folders.

| Folder | What goes in it |
|---|---|
| `logo/` | The company logo (PNG, SVG, JPG or WEBP). The first file by name is used. |
| `stem_profile/` | The company profile PDF, opened by "STEM Profile" in the top bar. |
| `homepage/home_slider/` | `1.png`, `2.png`, … one home slide per picture. |
| `homepage/our_story/` | `1.png` (large) and `2.png` (small). |
| `homepage/stats.json` | The statistics bar (edit it in the admin panel). |
| `projects/<project_name>/` | `1.png`, `2.png`, … plus `project.json` with the details. The first picture is the cover. |

The admin panel is not linked on the site: open `/admin` directly.

A project folder holding only pictures also shows up; fill in its details in the admin panel.

Pictures and projects removed in the admin panel are moved to `.trash/`, so they can be recovered.
