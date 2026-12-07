# TeaTime TV — design prototype

The **TV side of TeaTime**: the screens a family's TV shows. Moments (photos and videos the family sends from their phones) play on the TV, along with **Memories** that TeaTime makes from them. It's designed for a grandparent sitting across the room with a TV remote.

This is a clickable design prototype, not the production app. It's for the team and client to review the experience.

**Live:** https://maymyatnoekhin185.github.io/teatime-tv/

The mobile app lives in a sister repo, [teatime-onboarding](https://github.com/maymyatnoekhin185/teatime-onboarding) ([live](https://maymyatnoekhin185.github.io/teatime-onboarding/)). The phone and the TV are paired, so the rules they share (connecting a TV, the family PIN, captions, Memories and so on) are kept identical in both repos' `CLAUDE.md`.

## Try it

Open the live link: the opening plays, then Home (a first visit starts as a connected TV, so you can see the timeline without a phone or code). The **review panel** on the left is a design aid, not part of the TV. It has:

- **Home / Care Home** (the two buttons at the top): Lisa’s TV at home, or Margaret’s TV at a care home.
- **First run** (2 Dec): after connecting, **Who's watching?** (they type their first name, which names the TV), then straight to Home, which greets them ("Welcome, Lisa.") while the moments arrive on the timeline, with a button to watch what's there (review panel → Set up 4–5).
- **Opening** (2 Dec; 7 Dec: the phone app's own logo animation and words, shared with the mobile repo in `opening.js` / `opening.css`): every time the TV opens, a petal fans out into a flower that folds into the TeaTime logo, "TeaTime" and "Your family is waiting" appear beside it, then the logo bursts into small TeaTime logos that fly out like butterflies, and Home appears behind them (review panel → 1 · Opening).
- **Ed's feedback, 2 Dec:** `review.html` shows what changed (the opening as a storyboard, the first-use flow, the words, the new timeline). Link at the top of the review panel.
- **Play the timeline** opens **Cinematic Mode**, the timeline's own player: everything but the photo, the story text and the timeline's thin line fades away, and it moves on a story every 8 seconds, oldest to newest (OK pauses, Left/Right step, Back stops). A moment, a story or a memory opened on its own plays in the standard player.
- **Memories** on Home: every kind of memory gets its own rail under the timeline (Show → All). Design A was chosen on 29 Nov, so the B and C options are gone.
- **Links** jump to any screen: set-up, Home, the viewer for every photo and video shape, Memories, the memory wall, This TV.
- **Simulate** what would come from a phone: the QR being scanned, a new moment arriving, a new memory being made.

**The options pill** (bottom right, under the TV) switches the sketches to compare. Each small button opens just that option above it:

- **The timeline** is Playhead + Depth (3 Dec: the only one; the other looks were removed). For you is hidden for now.
- **How a story plays** (stories, Play the timeline, memories; not a single moment): Into the collage. Each photo comes in full screen (portraits gather two or three side by side), then zooms into its place in a collage that fills the screen; the collage holds at the end. The earlier Prints style is hidden for now (3 Dec).
- **When left alone** (7 Dec): 2 minutes without a key on any screen brings the **memory wall** (never while something plays). Left on a moment, that upload's wall (one photo: just that photo); on a memory, its own wall; anywhere else, the family's. Ambient mode and the slideshow are gone. `?idle=10` brings it after 10 seconds, to try it.

Margaret's care TV plays everything 1.5× slower.

Use the keyboard like a remote:

| Remote | Keyboard |
|---|---|
| D-pad | Arrow keys (mouse wheel, trackpad and swipe work too) |
| OK | Enter or Space |
| Back | Esc or Backspace |
| Numbers | 0–9 (on the code screen; the right code is **2580**) |

A link can open a particular set-up straight away:

| Add to the link | Opens |
|---|---|
| `?tv=care` | Margaret’s care home TV |
| (join several with `&`) | e.g. `?tv=care&arr=top` |
| `#viewer/m-mix` (any screen's link from the panel) | That screen |

For example: https://maymyatnoekhin185.github.io/teatime-tv/?tv=care#home

## What's in it

- **Connecting a TV:** QR first ("Scan to send photos to this TV"), or **Got a code from family?** with a 4-digit code sent from the phone.
- **Home = the family timeline:** one line through the family’s year with a story per event, and shared stories in pink. The focused story plays itself behind the text, its caption typed out. Watch a story, or Play the timeline from the start; photos that aren't landscapes pair up in twos and threes (Ed's p13). Photos change with a mix of transitions, each where it fits: Push, Zoom through and Doors take turns as the story changes; Iris when the next person's photos start; Blinds for photos side by side; Fade between one person's photos. Below it, Show chips (People, Years, Events, Places, This time last year, Favourites) and the rails. The profile chip opens This TV.
- **Viewer:** photos and **real videos** in every shape (16:9, 4:3, 3:2, square, 3:4, 9:16, panorama), each shown whole, never cropped. Captions up to 250 characters are shown in full, with time to read them.
- **Memories:** People, Events, Places and "Looking back" (A year ago, Story, Month). Memory channels were removed on 1 Dec; Live replaces them (while you choose to watch, the family can send messages that show as a family chat on the right; Up reacts (❤️ 😂 😮 👏), Back hides it; This TV → Manage turns it off).
- **Memory wall:** after 2 minutes without a key, on any screen (7 Dec: replaces ambient mode, the slideshow and the timeline playing itself).
- **Care community TV:** the family's moments plus posts from the care home.

The full behaviour, every scenario and the decisions behind them are in **[UX.md](UX.md)**.

## Run it locally

No build step and no dependencies, just Node:

```
node dev-server.mjs 5174
```

Then open http://localhost:5174. (Port 5173 is used by the mobile prototype.)

## Files

| File | What it is |
|---|---|
| `index.html` | The page and the review panel |
| `app.js` | Every screen, the remote/focus handling and the sample data |
| `styles.css` | All styles |
| `assets/` | Images, icons and video clips |
| `dev-server.mjs` | A tiny local server (supports video streaming) |
| `UX.md` | The spec: scenarios, screen map, decisions |
| `CLAUDE.md` | Project notes and the shared contract with the mobile repo |

Everything is drawn on a 1920 × 1080 stage (the Figma TV frame) and scaled to fit the window.

Sample photos, people and families are placeholders. The video clips in `assets/clip-*.mp4` are real short videos from [Pexels](https://www.pexels.com) (free under the Pexels licence), each with a cover still in `assets/poster-*.jpg`; stock people stand in for the family. Replace them with the family's own videos under the same names.

## Design source

Figma file `Uk1zH52TS6WFucHkYVFKJY`, section "TV UI Final" (`13283:30526`), plus the onboarding flowchart (`13903:5026`).

## Branches and the live site

| Branch | Its job |
|---|---|
| **`main`** | The approved version: what the team and client see, here on GitHub and on the live site (GitHub Pages publishes from `main`) |
| **`tv-design`** | The workspace: new designs and changes are made here first |

When a version is ready to share, `tv-design` is merged into `main` ("publish"), and the live site updates within a minute or two. Work in progress on `tv-design` never shows on the live link.
