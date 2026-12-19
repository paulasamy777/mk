# public/images

Static images served from `/images/...`. Only real TripIt assets go here (SRS UX-05, UX-06).

Source folder: `TripIt-Design-Screens-and-SRS.zip` → `design-screens/03-Reference-Assets/`.

| File | Used for | Status |
| --- | --- | --- |
| `06-TripIt-Logo.png` | Yellow logo on the dark site (header, footer). Never replace it with a typed letter. | Added in Phase 0 |
| `07-TripIt-Logo-Ink.png` | Ink logo for light surfaces (receipts, exports). | Added in Phase 0 |
| `01-Egyptian-ID-Sample-Front.jpg` | ID upload example, front side (WEB-91). | Added in Phase 0 |
| `02-Egyptian-ID-Sample-Back.jpg` | ID upload example, back side (WEB-91). | Added in Phase 0 |

If a file is updated by the client, drop the new version here with the **same file name** so no code changes.

Trip photos: put real TripIt photos in `public/images/trips/` (for example `fayoum-desert-escape.jpg`).
Until then mock trips use `coverImage: null` and the UI shows a dark placeholder block.
Never commit real ID photos, faces or names of families.
