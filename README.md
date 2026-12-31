# First Response — offline first-aid guide

A small, dependency-free web app: tap what you're seeing (bleeding, choking,
a burn…), get short numbered steps, optionally have them read aloud. Visit
it once with any signal and it keeps working with none, because everything
it needs gets cached on the device the first time it loads.

Content is a plain-language rewrite of standard first-aid practice (the
same core actions taught in Red Cross / St John / basic-first-aid-manual
style courses), restructured for fast scanning under stress rather than as
a medical text.

**This app supports — it does not replace — calling emergency services
(108 in India) and getting trained medical help.** It is not a substitute
for certified first-aid training. Please read `js/data.js` end-to-end
before relying on it for real, and ideally have a working first-aider or
clinician review the wording.

---

## Try it online

No build step — it's plain HTML/CSS/JS.  Access it at this website:
https://shreyasmutha.github.io/First-Response/

Service workers and "Add to home screen" both require either `localhost`
or real HTTPS — that's a browser security rule, not something this app
controls. Opening `index.html` directly via `file://` will show the UI but
**will not** register the service worker or install as an app.

## Deploying it for real

Any static host with HTTPS works — no server-side code at all:

- **GitHub Pages**: push this folder to a repo, enable Pages on the
  `main` branch. Free, and stays up as long as the repo does.
- **Netlify / Vercel / Cloudflare Pages**: drag-and-drop the folder in
  their dashboard, or connect the repo. Also free at this scale.

Once it's live, open it once on a phone, tap **"Add to home screen"**
(Android/Chrome will offer this automatically; on iPhone it's the Share
sheet → "Add to Home Screen" — iOS doesn't expose the automatic prompt).
After that first visit, airplane mode is enough to test that it truly
works offline.

If you ever change any file, bump `CACHE_NAME` in `sw.js` (e.g. `v1` →
`v2`) — otherwise returning visitors keep getting the old cached version.

---

## How the pieces fit together

```
index.html        — page shell, all screens render into #app-main
css/styles.css     — all styling (no external CSS/fonts loaded)
js/data.js         — all first-aid content, kept separate from logic
js/app.js          — rendering, routing, speech, offline/install logic
sw.js              — service worker: caches the app shell on first visit
manifest.json      — makes it installable as a home-screen app
icons/             — app icons (simple generated placeholders — swap
                      these for real artwork before shipping)
```

There's no framework and no build step on purpose — fewer bytes to pull
down on a bad connection, and one less moving part to break once this has
to run with zero signal in the field.

## A couple of intentional departures from the original idea

**Voice: browser text-to-speech instead of downloaded audio files.**
The Web Speech API (`speechSynthesis`) uses the voice already built into
the phone's OS — nothing to download, ever, and it's already sitting
there the instant the page itself is cached. The trade-off: voice
*quality* and language coverage depend on what's installed on that
person's phone, not on this app. If you later need a guaranteed-quality
voice in a specific local language that a phone's TTS doesn't cover well
(this matters especially for languages like Khasi or Garo, which are
unlikely to have good phone TTS support), the fix is to pre-record short
audio clips per category and cache them the same way the rest of the app
shell is cached — that's a real option, just a bigger download (a few MB
of audio instead of ~60KB of code), so it's worth doing deliberately
rather than by default.

**Language: not auto-detected by GPS location.** Location needs a
permission prompt and, for turning coordinates into "which language do
people here speak," typically a network lookup — both work against the
"loads instantly, works offline" goal, and location doesn't reliably
imply language anyway (a tourist, a health worker from elsewhere, a
migrant worker). The code is structured so a second language is just a
new key next to `en` in every object in `js/data.js` (see the `LANG_NOTE`
at the bottom of that file) — with the browser's own language setting
(`navigator.language`) as a much cheaper, offline-friendly signal for
which one to show by default. **Please don't machine-translate the
medical content, though** — a wrong word in a "do not" line is exactly
the kind of mistake this app exists to prevent. Get it checked by a
bilingual first responder or clinician before it goes live in a second
language.

## Adding or editing an emergency type

Everything is one object in the `CATEGORIES` array in `js/data.js`:

```js
{
  id: 'burns',
  critical: false,          // true = red hazard-stripe treatment
  icon: 'flame',            // must match a key in ICON_PATHS in app.js
  sources: [ 'IFRC 2025, p288–290' ],  // the guideline page the wording follows
  label:    { en: 'Burns' },
  subtitle: { en: 'Heat, chemical, or scald injury' },
  signs:    { en: [ '...' ] },
  steps:    { en: [ '...' ] },
  doNot:    { en: [ '...' ] }
}
```

Add a new object to add a new card — nothing else needs to change.

## Known limitations / good next steps

- **Icons are simple hand-drawn placeholders**, not a polished icon set —
  fine for a prototype, worth commissioning real artwork before a public
  launch.
- **Only tested in Chromium via automated clicks + a phone-sized
  viewport** — please test on the actual low-end Android devices and
  browsers (and, separately, with a real screen reader like TalkBack or
  VoiceOver) your target users have, since TTS voice availability, install
  prompts, and low-end performance all vary a lot device to device.
- **Content needs a clinical/first-aid-trainer review** before this is
  put in front of real emergencies — I've written it as careful,
  standard first-aid practice, but I'm not a substitute for that sign-off.
- Consider a **guided, one-step-at-a-time mode** (big "Next step" button
  instead of a scrollable list) for genuinely hands-free use while
  someone is mid-compression — the current read-aloud already queues and
  highlights steps in order, but a dedicated wizard view would make the
  hands-free case even clearer.
