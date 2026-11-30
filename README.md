# SimplyDone

**Everything you need to get your documents done. Without the complication.**

SimplyDone is an AI-powered document assistant for people who find paperwork hard: older adults, people without computers, people who struggle with administration, and people who live in a different language than their paperwork.

Built with React Native + Expo (SDK 58), iOS and Android, with a Mistral AI backend.

---

## 1. Product architecture

```
┌────────────────────────────────────────────────────────────┐
│                     SimplyDone app (Expo)                  │
│                                                            │
│  UI (src/app)  ──  Design system (src/theme, src/components)│
│       │                                                    │
│       ├── i18n (src/i18n)          9 interface languages    │
│       ├── Document library (src/lib/documents)             │
│       │     • PDFs stored on-device (expo-file-system)      │
│       │     • Metadata in AsyncStorage                     │
│       ├── PDF engine (src/lib/pdf, src/lib/signature)       │
│       │     • expo-print for photo/letter → PDF             │
│       │     • pdf-lib for signature stamping               │
│       └── AI client (src/services/ai) ── HTTPS ──┐          │
└──────────────────────────────────────────────────│──────────┘
                                                   ▼
                                    ┌─────────────────────────────┐
                                    │  Secure backend (server/)   │
                                    │  • Holds MISTRAL_API_KEY    │
                                    │  • Never ships in the app   │
                                    │  • POST /api/assistant      │
                                    └──────────┬──────────────────┘
                                               ▼
                                        Mistral AI API
```

Key rules:

- **API keys never live in the app.** The app talks only to your backend (`/api/assistant`), which forwards requests to Mistral.
- **On-device first.** Scanning, PDF creation, signing, and the library all work fully offline. Nothing leaves the phone unless the user explicitly uses *Ask AI*.
- **Explicit consent.** Before anything is sent to the AI, the app shows what will be sent and asks for confirmation. Documents can contain personal, financial, or medical information.

## 2. App structure and navigation

Single stack (`expo-router`), no tabs, no hidden menus:

| Screen | Route | What it does |
| --- | --- | --- |
| Home | `/` | Greeting, "What would you like to do today?", 6 action cards, language selector, settings |
| Scan | `/scan` | Native document scanner → check pages → PDF → share/save |
| Photos to PDF | `/photos-to-pdf` | Pick photos → arrange order → name → PDF → share/save |
| Create document | `/create` | Pick a template → fill simple form → PDF → share/save |
| Sign | `/sign` | Pick PDF or photo → position + resize signature → draw it → signed PDF |
| My documents | `/documents` | Search, category filter, open/share/rename/delete |
| Ask AI | `/ask-ai` | Pick a document → pick a task (explain, translate, summarize, dates, next steps) → consent → answer |
| Settings | `/settings` | Language, privacy explanation, Plus teaser, about |

Every flow ends in the same **success screen** (share → my documents → back to start) so users always get clear confirmation and an obvious way back.

Main scanning flow, exactly as specified: **Take photo → Check document → Create PDF → Share or save.**

## 3. Visual design

Defined once in `src/theme.ts`:

- Base: warm cream `#FBF6EE`; text: dark navy `#22304A`
- Accents: pastel blue `#A9C9EE`, mint `#BCE3CE`, lavender `#D8D2F2`, peach `#F6D9C7`
- Large rounded cards and pill buttons (radius up to 32), big touch targets (≥ 60 dp buttons), generous spacing, subtle shadows
- Every icon is a hand-drawn SVG in `src/components/icons.tsx` — no office-style clip art

## 4. Features in this MVP

- **Scan a document** — uses the native platform document scanner (`CameraView.scanDocumentAsync`) with automatic edge detection, cropping and straightening on iOS (VisionKit) and Android (ML Kit). Multi-page, returns a PDF directly. Falls back to a simple camera capture flow where the native scanner is unavailable.
- **Photos to PDF** — multi-select from gallery (order preserved), reorder rows with ↑ ↓ ✕, rename, generate one A4 PDF, share anywhere (WhatsApp, email, …).
- **Create a document** — five templates (formal letter, cancellation, request for information, personal letter, administrative letter) with a plain-language form. Voice dictation is planned (see roadmap).
- **Sign a document** — pick a PDF (or a photo of a page), drag and resize the signature on the page, draw it with a finger on a large pad, and the signed copy is saved as a new PDF. **A drawn signature is a picture of your signature, not a qualified electronic signature — it may not be legally valid for every document.** The app says this to the user in plain language.
- **My documents** — search by name, filter by category (Scanned, Created, Signed, From photos), rename, delete, open or share.
- **Ask AI (Mistral)** — explain in simple words, translate, summarize, find dates and deadlines, explain what to do next. Documents are only sent after an explicit consent tap, and the AI is configured only when the app is pointed at your backend.

## 5. Languages

Nine interface languages, switchable on the home screen and persisted:

English · Français · Deutsch · Lëtzebuergesch · Português · Italiano · Español · Nederlands · Hrvatski

All strings live in `src/i18n/translations.ts` (fully typed — TypeScript enforces that every language has every string).

**Interface language and document language are independent.** A user can run the app in Croatian, scan a French letter, and ask the AI to explain it *in Croatian* — the AI task picker has its own language choice for translations and answers, and the backend prompts Mistral to always answer in the user's chosen language.

## 6. Secure Mistral AI integration

The app never contains a Mistral API key. `src/services/ai.ts` sends requests to your backend:

```
POST {BACKEND_URL}/api/assistant
{
  "task": "explain" | "translate" | "summarize" | "dates" | "next_steps" | "write",
  "targetLanguage": "hr",
  "text": "…",            // or
  "images": ["data:image/jpeg;base64,…"]   // max 5 page images
}
```

The backend (`server/index.js`) builds the system prompt (plain, accessible language, no jargon, answer in `targetLanguage`), chooses a text model (`mistral-small-latest`) or a vision model (`pixtral-large-latest`) when page images are attached, and returns the answer. It never logs document content and returns 503 if no API key is configured.

The backend URL is configured via `EXPO_PUBLIC_BACKEND_URL` or `app.json → extra.backendUrl`.

## 7. Privacy model

1. All scanning, PDF creation, signing, and storage happen **on the device**.
2. Documents stay in the app's private storage; users delete them any time from *My documents*.
3. **Nothing is sent to any AI service without a clear, explicit user action** — the *Ask AI* flow shows exactly what will be sent and requires a consent tap every time.
4. The Mistral API key lives only on your backend, never in the app bundle.

## 8. Business model (planned)

| Tier | Included |
| --- | --- |
| **Free** | Scan documents, create PDFs, combine photos, sign, share — everything essential stays free |
| **SimplyDone Plus** | OCR / searchable documents, secure cloud backup, advanced organization |
| **SimplyDone AI** | Explanations, translations, summaries, AI letter writing, form help (requires backend) |

The current MVP ships the Free tier fully working, with the AI tier wired end-to-end as soon as the backend is configured. Plus features are not gated yet.

## 9. Run and test

### Prerequisites
- Node 20+
- The **Expo Go** app on your phone (App Store / Play Store), or a dev build
- For the AI features: a Mistral API key

### Run the app
```bash
npm install
npm start          # then scan the QR code with your phone
```
- **iPhone**: scan the QR code with the Camera app → opens in Expo Go
- **Android**: open Expo Go → scan the QR code
- Press `i` / `a` in the terminal for a simulator/emulator

> Note: the native document scanner and camera require a **development build** or a store build; Expo Go on Android supports `expo-camera`, while the full VisionKit/ML Kit document scanner experience is best tested with `npx expo run:ios` / `npx expo run:android` on a device. The app falls back to a simple camera flow automatically.

### Run the AI backend
```bash
cd server
cp .env.example .env        # then put your real MISTRAL_API_KEY in .env
npm install
npm start                   # listens on :8787 by default
```

Then point the app at it:
```bash
# From the repo root — use your computer's LAN IP, not localhost,
# because the phone cannot reach your machine's localhost:
EXPO_PUBLIC_BACKEND_URL=http://192.168.x.x:8787 npm start
```

Check it works: open `http://<your-ip>:8787/health` in a browser.

### Use it in Expo Go without a computer (EAS Update)

One-time setup, about 5 minutes:

1. Create a free account at [expo.dev](https://expo.dev/signup)
2. Create an access token: [expo.dev/accounts/settings/access-tokens](https://expo.dev/accounts/settings/access-tokens) → **Create token**
3. In this repo: **Settings → Secrets and variables → Actions → New repository secret**, name it `EXPO_TOKEN`, paste the token

That's it. Every push to `main` now publishes the app to Expo's servers. The workflow run (repo **Actions** tab → *CI* → *Publish to Expo Go*) shows a link like `exp://u.expo.dev/<project-id>` — open it on your phone with Expo Go installed and the app launches. Update the code, push, and the same link serves the new version instantly.

### Quality checks
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
```

## 10. Roadmap

- Voice input for document creation ("describe what you want, we write it")
- OCR and searchable documents (Plus)
- Encrypted cloud backup (Plus)
- Guided form filling with the AI
- Reminder notifications for deadlines found by the AI
- Subscriptions for Plus / AI tiers

## Repository layout

```
src/app/        Screens (expo-router routes)
src/components/ Design system + icons + shared UI
src/i18n/       9-language dictionary + provider
src/lib/        PDF generation, signing, document storage, templates
src/services/   Backend AI client
server/         Secure Mistral proxy (Express)
```
