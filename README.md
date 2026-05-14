# Job Form Autofill (Chrome Extension MVP)

A Manifest V3 Chrome extension that autofills Google Forms job application fields using your local profile data.

## What this extension does

- Injects an **Autofill Form** button on Google Forms pages
- Scans questions from Google Forms DOM (`div[role="listitem"]`)
- Reads question labels and normalizes text
- Matches labels to your profile fields using keyword mapping
- Autofills:
  - Text inputs
  - Textareas
  - Radio buttons
  - Checkboxes
  - Dropdowns (best effort)
- Supports priority-based selection for fields like role and preferred location
- Logs only failures (`no match` / `FAILED`) to keep debugging focused

## Current MVP Features

- MV3 extension with content script injection on `https://docs.google.com/forms/*`
- Floating one-click **Autofill Form** button in the form UI
- React-safe input update strategy (native setter + input/change events)
- Label matching with normalization and ordered keyword precedence
- "Always Yes" behavior for comfortable/open/willing style questions
- Role preference priority selection
- Location preference priority selection
- Personal profile kept in a local-only file ignored by git

## Project Structure

```text
.
├─ public/
│  └─ manifest.json
├─ src/
│  ├─ content/
│  │  ├─ index.ts          # main content script + autofill orchestrator
│  │  └─ scanner.ts        # question scanning + type detection
│  ├─ types/
│  │  ├─ profile.ts        # Profile type only (safe to commit)
│  │  ├─ profile.example.ts# safe template (commit this)
│  │  └─ profile.personal.ts # local personal data (gitignored)
│  └─ utils/
│     ├─ normalize.ts      # text normalization helper
│     ├─ fieldMap.ts       # label->profile key mapping + match order
│     └─ fillers.ts        # text/radio/checkbox/dropdown fillers
├─ .gitignore
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

## Data Privacy Model

Personal data is separated into:

- `src/types/profile.personal.ts` (local-only, gitignored)
- `src/types/profile.example.ts` (safe template for repository)

`.gitignore` contains:

- `src/types/profile.personal.ts`

This keeps personal details out of GitHub pushes.

## Supported Profile Fields

The extension currently supports these profile keys:

- name
- phone
- email
- linkedin
- currentOrganization
- totalExperience
- relevantExperience
- frontendExperience
- backendExperience
- currentCTC
- fixedVariablePay
- expectedCTC
- inhandOfferCTC
- noticePeriod
- currentLocation
- highestDegree
- topSkills
- preferredLocations (priority list)
- preferredRole (priority list)
- comfortableDelhi
- comfortableGeneric
- holdingOffers

## Matching Rules (How labels are mapped)

- Form label text is normalized (lowercase, punctuation removed, spaces collapsed)
- A keyword dictionary maps similar labels to one profile key
- Matching uses `includes` checks on normalized text
- Match order is explicit so more specific intent wins
- Comfortable/open/willing questions are prioritized before tech keywords

## Priority Behavior

For list-type fields (arrays), the extension selects the first available option in form order preference.

Examples:

- `preferredRole` priority: Backend -> Fullstack -> AI Backend Engineer
- `preferredLocations` priority: Bangalore -> Delhi -> Gurgaon -> Noida -> Hyderabad -> All

Works for radio, checkbox, and dropdown question types.

## Install and Run

## 1) Install dependencies

```powershell
npm install
```

## 2) Build extension

```powershell
npm run build
```

## 3) Load into Chrome

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select the `dist` folder

## 4) Use on Google Form

1. Open a Google Form `viewform` URL
2. Click **Autofill Form** button
3. If failures occur, open Console and review warnings

## Update your personal data

Edit only:

- `src/types/profile.personal.ts`

Then rebuild and reload extension:

```powershell
npm run build
```

Reload extension in `chrome://extensions` and refresh the Google Form tab.

## Known Limitations

- File upload fields (resume upload) cannot be auto-filled from local disk due to browser security restrictions on file inputs
- Dropdown option rendering timing can vary by form (best effort implemented)
- Extremely custom labels may need additional keywords in `src/utils/fieldMap.ts`

## Troubleshooting

- Button not visible:
  - Ensure you are on `https://docs.google.com/forms/*`
  - Reload extension and refresh form tab
- Field not filled:
  - Check Console for `no match` or `FAILED`
  - Add/adjust keywords in `src/utils/fieldMap.ts`
- Old behavior after edits:
  - Run `npm run build`
  - Reload extension
  - Refresh form page

## Scripts

- `npm run build` -> production build to `dist`
- `npm run dev` -> watch mode build for faster iteration

## Tech Stack

- Chrome Extension Manifest V3
- TypeScript
- Vite
- Content Script architecture
- Local profile source file (no backend)

---

This is an MVP and optimized for fast manual testing on real job application Google Forms.
