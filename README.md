# The Amana Experience • Birthday Website

A personalized, mobile-friendly Vue 3 birthday website for **Amana** (December 27), built around a dreamy **Sky Lantern Night × Rapunzel-inspired fairytale** theme celebrating five years of friendship since 12th standard.

## Project Structure

```text
AMANA 27/
├── index.html                  # App entry point (zero build step required)
├── css/
│   └── style.css               # Twilight sky theme, lantern glow, transitions & reduced-motion
├── js/
│   ├── vendor/
│   │   └── vue.global.prod.js  # Local Vue 3 production build
│   ├── data.js                 # All text, timeline, 5 lanterns, scrapbook, quiz & letter
│   ├── audio.js                # User-controlled music player + gentle fairytale music-box synth
│   ├── components.js           # Reusable Vue components & original SVG illustrations
│   └── app.js                  # Root Vue 3 application & state management
├── assets/
│   ├── images/                 # Place 5–10 personal photos here
│   ├── illustrations/          # Optional extra artwork
│   ├── audio/                  # Optional MP3 track (never autoplays)
│   └── fonts/                  # Optional offline font files
└── README.md
```

## How to Personalize Before Sharing

Open `js/data.js` and edit:

1. **Five-Year Timeline (`timeline`)**: Add confirmed dates or exact 12th standard / college milestones.
2. **Five Memory Lanterns (`memoryLanterns`)**: Replace the `[Personalize ...]` notes with your real memories and inside jokes.
3. **Photo Scrapbook (`scrapbook`)**:
   - Save 5–10 compressed photos into `assets/images/` (e.g., `photo1.jpg`).
   - Update each `src: 'assets/images/photo1.jpg'`, `caption`, `dateLabel`, and `alt` text.
   - Until you set `src`, custom fairytale SVG scenes appear automatically.
4. **Birthday Letter (`letter`)**: Replace the `[Personalize ...]` section with your own words.
5. **Optional Song (`music.audioSrc`)**:
   - Place a licensed/personal `.mp3` inside `assets/audio/` and set `audioSrc: 'assets/audio/your-song.mp3'`.
   - If left blank, the built-in Web Audio API music-box lullaby plays when Amana clicks Play.

## Preview Locally

You can open `index.html` directly in a browser, or run a lightweight local server:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Publish to GitHub Pages

1. Push this folder to a private or unlisted GitHub repository (keep personal photos private and share the link only with intended viewers).
2. Go to **Settings → Pages**, select **Deploy from a branch** (`main` / `/ (root)`), and save.
3. Share the published URL with Amana on December 27!

