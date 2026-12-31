# Family Learning Games

A static React + Vite site for the family: Julianna’s 3rd-grade quests, Dorian’s kindergarten adventure map, Family Money & Economics (all 16 lessons), and a grown-up dashboard. Weekly spelling files still live in `data/` so Friday updates keep working. There is no backend.

## v2 preview

```
npm install
npm run dev
npm run build
npm run preview
npm run test:e2e
```

`data/` and `audio/` stay at the repo root. The Vite build copies them into `dist/`. GitHub Pages deploys `dist/` from `main` with `.github/workflows/deploy.yml`.

ElevenLabs clips can be dropped into `audio/el/` using `audio/el-manifest.json`. See `docs/ELEVENLABS.md`.

PINs stay in the app config and are a casual gate, not security. Do not put PIN values in docs or commits.

## Who plays

The landing page is a fast profile picker: Julianna, Dorian, Family, and Grown-Up. Each profile has its own PIN keypad. The logged-in role is kept in `sessionStorage` (`ju_role`).

- **Julianna (3rd grade):** Daily Quest Map (Spelling, Reading Speed, Math, Fix-it, Bonus Boss), the existing spelling/reading/math games, and new Multiplication Flash Cards for 2s, 5s, and 10s. Daily quests award Stars, not real tokens.
- **Dorian (kindergarten):** Five-stop Adventure Map (Warm-up, New skill, Review, Fix-it, Bonus), treasure chest, then Free Play. Twenty shelf games plus warm-up, including Ten frames, Groups of 10, and Count by 10s. Each finished stop still awards 2 real tokens (10 per day).
- **Family:** Money & Economics lessons 1–16, including the pretend stock market with well-known companies.
- **Grown-Up:** Action Center, 9-tile dashboard for each child, Token Ledger with Mark as given, backups, and settings.

## Worlds, Stars, and cards

Whisperwood Hollow is unlocked at the start. Volcano Valley, Coral Kingdom, Starlight Citadel, and Turbo Pixel Arcade unlock with Stars. Stars are spent in the Avatar & World Shop. Collectible cards come only from daily maps, treasure chests, and streaks.

Question screens stay calm and high-contrast. Maps, chests, and card reveals use celebrations.

## Progress and backups

v2 reads the existing `localStorage` keys in place and writes new UI state to additive `ju_ui_v2_*` keys. On first load it saves a one-time safety snapshot of legacy keys. JSON and ZIP backups from v1–v9 import losslessly. Exports are v10 and keep every v9 field plus the new v2 state.

## Add a new week (each Friday)

Keep using the existing week script. It writes `data/weeks.json` and `data/week-*.json`. Do not move `data/` or `audio/` out of the repo root.

```
python3 add_week.py 2026-11-02 word1 word2 ... word12 \
  --subject spelling --label "Week ..." \
  --clues clues.json
```

## Audio

Playback order:

1. Parent recordings in IndexedDB (`ju-recordings` / `clips`)
2. ElevenLabs MP3s listed in `audio/el-manifest.json`
3. Existing clips in `audio/kinder/` and `audio/round2/`
4. Browser SpeechSynthesis

The site never calls ElevenLabs at runtime.
