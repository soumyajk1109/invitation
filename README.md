# Kavya & Mayur

Scroll-driven wedding invitation. The premise is “Walk with us to our wedding.”

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

`npm run dev` starts the local preview. `npm run build` writes a static Netlify-ready site to `dist`. `netlify.toml` publishes that folder.

## Edit the wedding

All guest-facing details live in `src/wedding.config.ts`.

- Names, invitation line, ceremony, date, timezone and muhurtham
- `events`: add or remove an entry and the corridor gains or loses that chapter
- `venue.mapUrl`: leave empty to hide “Get directions”
- `rsvp.href`: leave empty to show the reply line without a button
- Empty optional actions are omitted. Do not invent a date, hall, family name or phone number

The hall name and street address are still a marked preview.

## Replace the artwork

Illustrated frames are in `public/art/`. Replace a file without renaming it:

- `kavya-stand.png` — full-length Kavya, facing the guest
- `mayur-stand.png` — full-length Mayur, facing the guest
- `couple-join.png` — both people, inside hands meeting at one point
- `couple-walk-a.png` — rear three-quarter, first stride
- `couple-walk-b.png` — rear three-quarter, opposite stride
- `couple-finale.png` — stopped under the arch, turned slightly toward the guest, hands joined

Draw them about 3:4, full length, feet on the same ground line, transparent background. The reference photographs stay in `references/photos/` and are not part of the public build.

`npm run key-art` turns the green-screen source frames into those PNG files. It is a development step, not required for the site to run.
