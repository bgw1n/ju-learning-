# ElevenLabs clip drop-in

This static site never calls ElevenLabs at runtime. After clips are generated, put the MP3 files in `audio/el/` and list them in `audio/el-manifest.json`.

## Manifest schema

```json
{
  "sound-m": "audio/el/sound-m.mp3",
  "word-cat": "audio/el/word-cat.mp3",
  "prompt-dorian-hello": "audio/el/prompt-dorian-hello.mp3"
}
```

Each key is the lookup id the player asks for. Each value is the site-relative MP3 path.

## Playback priority

1. Parent recordings in IndexedDB (`ju-recordings` / `clips`)
2. ElevenLabs files listed in `audio/el-manifest.json`
3. Existing site clips in `audio/kinder/` and `audio/round2/`
4. Browser SpeechSynthesis (natural/enhanced OS voices, saved rate)

## Keys the player looks up

### Letter sounds
`sound-a` `sound-b` `sound-c` `sound-d` `sound-e` `sound-f` `sound-g` `sound-h` `sound-i` `sound-j` `sound-k` `sound-l` `sound-m` `sound-n` `sound-o` `sound-p` `sound-qu` `sound-r` `sound-s` `sound-t` `sound-u` `sound-v` `sound-w` `sound-x` `sound-y` `sound-z`

### Build-a-word
`word-bat` `word-bed` `word-bug` `word-bus` `word-can` `word-cap` `word-cat` `word-cot` `word-cop` `word-dog` `word-dot` `word-fed` `word-fog` `word-fox` `word-gum` `word-hug` `word-log` `word-man` `word-map` `word-mat` `word-mop` `word-mug` `word-nap` `word-pan` `word-pat` `word-pig` `word-pin` `word-pot` `word-ran` `word-rat` `word-red` `word-rug` `word-sap` `word-sat` `word-sun` `word-tap` `word-tub` `word-tug`

### Sight words
`sight-i` `sight-am` `sight-the` `sight-like` `sight-is` `sight-me` `sight-at` `sight-make` `sight-my` `sight-we` `sight-it` `sight-with` `sight-in` `sight-she` `sight-see` `sight-look` `sight-are` `sight-that` `sight-of` `sight-they` `sight-you` `sight-do` `sight-one` `sight-two` `sight-three`

### Numbers and helpers
`num-0` through `num-100`, `num-none`, `misc-blank`

### Sentence clips already used by sight games
`sent-she-full` `sent-she-pre` `sent-she-post` `sent-see-full` `sent-see-pre` `sent-see-post` `sent-look-full` `sent-look-pre` `sent-look-post` `sent-are-pre` `sent-are-post` `sent-that-full` `sent-that-pre` `sent-that-post` `sent-of-full` `sent-of-pre` `sent-of-post`

### Spoken prompts
`prompt-dorian-hello` `prompt-julianna-hello` `prompt-find-the-word` `prompt-how-many` `prompt-how-many-more-make-ten` `prompt-how-many-full-groups` `prompt-count-by-tens` `prompt-push-or-pull` `prompt-which-rhymes` `prompt-go` `prompt-yes` `prompt-try-again` `prompt-hear-it-again` `prompt-mission-done` `prompt-lesson-start` `prompt-we-finished`

The Emma and Clover voice pack is installed: 508 MP3 files in `audio/el/` and `audio/el-manifest.json`. The player looks up `prompt-*`, `sent-*`, `word-*`, `spell-*`, `misc-*`, and `num-*` keys directly. Text-slug aliases such as `yes-` stay in the manifest so older lookups still resolve. Apostrophes match both `mayas` and `maya-s` spellings.

Spoken text is also normalized before lookup: lowercase, apostrophes removed, punctuation stripped, then aliases `word-<slug>`, `sight-<slug>`, `sent-<slug>`, `prompt-<slug>`, and `num-<n>`. A single word such as `cat` plays `word-cat` when that file is listed. A sentence plays `sent-<slug>` when present. Missing keys fall through to the older clips or the browser voice. Numbers `0` through `100` look up `num-<n>` as soon as those files are listed.
