# TeaTime TV — design prototype

The **TV side of TeaTime**: the screens a family's TV shows. Moments (photos and videos the family sends from their phones) play on the TV, along with **Memories** that TeaTime makes from them. It's designed for a grandparent sitting across the room with a TV remote.

This is a clickable design prototype, not the production app. It's for the team and client to review the experience.

**Live:** https://maymyatnoekhin185.github.io/teatime-tv/

The mobile app lives in a sister repo, [teatime-onboarding](https://github.com/maymyatnoekhin185/teatime-onboarding) ([live](https://maymyatnoekhin185.github.io/teatime-onboarding/)). The phone and the TV are paired, so the rules they share (connecting a TV, the family PIN, captions, Memories and so on) are kept identical in both repos' `CLAUDE.md`.

## Try it

Open the live link: the opening plays, then Home (a first visit starts as a connected TV, so you can see the timeline without a phone or code). The **review panel** on the left is a design aid, not part of the TV. It has:

- **Home / Care Home** (the two buttons at the top): Lisa’s TV at home, or Margaret’s TV at a care home.
- **First run** (2 Dec): after connecting, **Who's watching?** (they type their first name, which names the TV), then straight to Home, which greets them ("Welcome, Lisa.") while the moments arrive on the timeline, with a button to watch what's there (review panel → Set up 4–5).
- **Opening** (2 Dec): every time the TV opens, the TeaTime logo spins in beside the name, then bursts into small TeaTime logos that fly out like butterflies, and Home appears behind them (review panel → 1 · Opening).
- **Ed's feedback, 2 Dec:** `review.html` shows what changed (the opening as a storyboard, the first-use flow, three wordings, the new timeline). Link at the top of the review panel.
- Left alone on the timeline, Home plays itself in **Cinematic** mode: everything but the photo, the story text and a thin line fades away, and it moves on a story every 8 seconds.
- **Memories** on Home: every kind of memory gets its own rail under the timeline (Show → All). Design A was chosen on 29 Nov, so the B and C options are gone.
- **Links** jump to any screen: set-up, Home, the viewer for every photo and video shape, Memories, ambient mode, This TV.
- **Simulate** what would come from a phone: the QR being scanned, a new moment arriving, a new memory being made.

**The options pill** (bottom right, under the TV) switches the sketches to compare. Each small button opens just that option above it:

- **Timeline look:** Playhead + Depth (default since 2 Dec), Scrapbook, and the earlier Playhead carousel and Depth corridor to compare. Scrapbook plays itself as a photo diary on paper. For you: none on Playhead + Depth, stamps on Playhead and Depth, the orbit on Scrapbook.
- **Words** (first use): three wordings for the greeting and its button.
- **How things play** (not an option any more): Play the timeline, a story or a memory plays as "prints on a table" (first photo, prints sliding in, a collage, a fade to the next). The hero playing by itself, the slideshow at rest and moments use our transitions (Push, Zoom, Doors, Iris, Blinds, Fade).
- **When left alone** (a rule, not an option): after the timeline or a story, the family’s memory wall; after a memory, that memory’s own wall; after a moment someone uploaded, the slideshow (that moment first). The care TV always uses the slideshow.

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
| `?look=scrap`, `playhead`, `depth` or `string` | That timeline look (Playhead + Depth is the default) |
| `?copy=b` or `c` | That first-use wording (A is the default) |
| (join several with `&`) | e.g. `?tv=care&look=depth` |
| `#viewer/m-mix` (any screen's link from the panel) | That screen |

For example: https://maymyatnoekhin185.github.io/teatime-tv/?tv=care&look=depth#home

## What's in it

- **Connecting a TV:** QR first ("Scan to send photos to this TV"), or **Got a code from family?** with a 4-digit code sent from the phone.
- **Home = the family timeline:** one line through the family’s year with a story per event, and shared stories in pink. The focused story plays itself behind the text, its caption typed out. Watch a story, or Play the timeline from the start; photos that aren't landscapes pair up in twos and threes (Ed's p13). Photos change with a mix of transitions, each where it fits: Push, Zoom through and Doors take turns as the story changes; Iris when the next person's photos start; Blinds for photos side by side; Fade between one person's photos. Below it, Show chips (People, Years, Events, Places, This time last year, Favourites) and the rails. The profile chip opens This TV.
- **Viewer:** photos and **real videos** in every shape (16:9, 4:3, 3:2, square, 3:4, 9:16, panorama), each shown whole, never cropped. Captions up to 250 characters are shown in full, with time to read them.
- **Memories:** People, Events, Places and "Looking back" (A year ago, Story, Month). Memory channels were removed on 1 Dec; Live replaces them (while you choose to watch, the family can send messages that show as a family chat on the right; Up reacts (❤️ 😂 😮 👏), Back hides it; This TV → Manage turns it off).
- **Ambient mode:** after 20 seconds idle on Home away from the timeline (on the timeline itself, Home plays itself in Cinematic mode instead).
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
