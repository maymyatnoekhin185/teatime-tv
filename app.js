/* TeaTime TV prototype — vanilla JS. One 1920×1080 stage, hash routes, D-pad focus. See UX.md for the behaviour spec. */
(function () {
  "use strict";

  /* ================= Data ================= */
  const A = (f) => "assets/" + f;
  // People. `face` = [photo, x%, y%, zoom%]: a face cut from a family photo, like a phone's People album.
  const PEOPLE = {
    sarah: { name: "Sarah", avatar: A("avatar-sarah.jpg"), face: ["xmas-baking.jpg", 27, 14, 420] },
    ed: { name: "Ed", avatar: A("avatar-ed.jpg"), face: ["xmas-beach.jpg", 19, 25, 380] },
    may: { name: "May", avatar: A("avatar-may.jpg") },
    tom: { name: "Tom", avatar: A("avatar-tom.jpg"), face: ["photo-tom-grad.jpg", 52, 31, 520] },
    lily: { name: "Lily", face: ["xmas-nan-hug.jpg", 60, 36, 560] },
    leo: { name: "Leo", face: ["xmas-presents.jpg", 33, 19, 430] },
    mia: { name: "Mia", face: ["photo-drawing.jpg", 50, 26, 520] },
    lisa: { name: "Lisa", you: true, avatar: A("avatar-lisa.png"), face: ["xmas-nan-hug.jpg", 40, 31, 470] },
    linh: { name: "Linh", avatar: A("avatar-linh.jpg") },
    nam: { name: "Nam", avatar: A("avatar-may.jpg") },
    mai: { name: "Mai", avatar: A("avatar-sarah.jpg") },
    henry: { name: "Henry", avatar: A("avatar-ed.jpg") },
    grace: { name: "Grace", avatar: A("avatar-grace.jpg") },
    kate: { name: "Kate", avatar: A("avatar-grace.jpg") }, // joins the Johnsons in the "timeline growing" simulation (placeholder avatar)
    // Care home staff who post for residents (care community TV only)
    activities: { name: "Activities team", avatar: A("avatar-community.svg") },
    priya: { name: "Nurse Priya", avatar: A("avatar-grace.jpg") },
  };
  const FAMILIES = [
    { id: "johnsons", name: "The Johnsons", since: "12 March 2026", moments: 35, members: [["sarah", 14, true], ["ed", 9], ["may", 9], ["tom", 3]] },
    { id: "nguyens", name: "The Nguyens", since: "2 May 2026", moments: 17, members: [["linh", 9, true], ["nam", 5], ["mai", 3]] },
    { id: "wilsons", name: "The Wilsons", since: "20 July 2026", moments: 19, members: [["henry", 12, true], ["grace", 7]] },
  ];
  // Two kinds of TV (review panel → "This TV"). A care community TV is just a TV whose family is a care family:
  // the family was made for a resident on the phone (E6/E7) and linked to the care home, so the care home's posts play here too.
  const TVS = {
    home: { kind: "home", name: "Lisa’s TV", owner: A("avatar-lisa.png"), since: "March 2026" },
    care: { kind: "care", name: "Margaret’s TV", owner: A("avatar-margaret.svg"), since: "17 November 2026", resident: "Margaret", room: "Room 12 · Lakeside wing", community: "Cheltenham Manor" },
  };
  let TV = TVS.home;
  const isCare = () => TV.kind === "care";
  // Margaret's family on her TV (the Johnsons, shown as "Margaret's family"). The layout stays stacked, so more families can be added.
  const CARE_FAMILIES = () => FAMILIES.filter((f) => f.id === "johnsons");

  // The family's photo library: when each was taken (photo date), where, and who is in it (named on the phones).
  const PH = {
    "autumn-dog": { src: "photo-autumn-dog.jpg", date: "10 May 2026", m: "2026-05", place: "Daylesford", people: ["leo", "mia"] },
    "kids-path": { src: "photo-kids-path.jpg", date: "11 May 2026", m: "2026-05", place: "Daylesford", people: ["leo"] },
    "newborn": { src: "photo-sarah-3.jpg", o: "p", date: "18 Jun 2026", m: "2026-06", people: ["sarah"] },
    "sofa-dog": { src: "photo-sofa-dog.jpg", date: "21 Jun 2026", m: "2026-06", people: ["mia", "leo"] },
    "beach": { src: "photo-beach.jpg", date: "14 Jul 2026", m: "2026-07", place: "Torquay", people: ["ed", "sarah", "mia"] },
    "drawing": { src: "photo-drawing.jpg", o: "p", date: "9 Sep 2026", m: "2026-09", people: ["mia"] },
    "dinner": { src: "photo-ed-1.jpg", date: "4 Oct 2026", m: "2026-10", people: ["ed", "sarah", "tom"] },
    "birthday": { src: "photo-birthday.jpg", date: "25 Oct 2026", m: "2026-10", people: ["lily", "leo"] },
    "tom-grad": { src: "photo-tom-grad.jpg", o: "p", date: "17 Nov 2026", m: "2026-11", people: ["tom"] },
    "xmas-tree": { src: "xmas-tree.jpg", date: "20 Dec 2025", m: "2025-12", people: ["sarah", "leo", "lily"] },
    "xmas-baking": { src: "xmas-baking.jpg", date: "22 Dec 2025", m: "2025-12", people: ["sarah", "lily"] },
    "xmas-star": { src: "xmas-star.jpg", o: "p", date: "24 Dec 2025", m: "2025-12", people: ["ed", "lily"] },
    "xmas-presents": { src: "xmas-presents.jpg", date: "25 Dec 2025", m: "2025-12", people: ["leo", "lily"] },
    "xmas-dinner": { src: "xmas-dinner.jpg", date: "25 Dec 2025", m: "2025-12", people: ["lisa", "leo", "lily", "ed"] },
    "xmas-nan-hug": { src: "xmas-nan-hug.jpg", o: "p", date: "25 Dec 2025", m: "2025-12", people: ["lisa", "lily"] },
    "xmas-beach": { src: "xmas-beach.jpg", date: "26 Dec 2025", m: "2025-12", place: "Torquay", people: ["ed", "sarah", "leo", "lily"] },
    // 8 Dec: a trip overseas, so the Places rail has more than one country (placeholder photos repeat)
    "nz-lake": { src: "shape-43.jpg", date: "18 Apr 2026", m: "2026-04", place: "Queenstown", people: ["leo", "mia"] },
    "nz-path": { src: "photo-kids-path.jpg", date: "19 Apr 2026", m: "2026-04", place: "Queenstown", people: ["leo"] },
  };
  // Places → the country each is in (from the photo's location). 8 Dec (Ed): the Places rail shows the country's flag and name.
  const COUNTRY = { au: { name: "Australia", flag: "flag-au.svg" }, nz: { name: "New Zealand", flag: "flag-nz.svg" } };
  const PLACE_IN = { Daylesford: "au", Torquay: "au", Anglesea: "au", "Box Hill": "au", "Lake Wendouree": "au", Queenstown: "nz" };
  const countryOf = (place) => COUNTRY[PLACE_IN[place]] || null;
  // 8 Dec (May): the country flags are hidden for now. FLAGS_ON = true brings back the flag on the Places cards and the
  // Queenstown trip added to show a second country (its photos, story and Places memory).
  const FLAGS_ON = false;
  // 8 Dec (May, after trying flags in many places): the country's flag only on the Places cards, small, before the place
  // and its country in the line under the card's title ("[flag] Queenstown, New Zealand · April 2026"). Nothing over the photo.
  const placeHtml = (place) => { const k = countryOf(place); return k ? '<span class="in-land"><img class="flag" src="' + A(k.flag) + '" alt="">' + place + ", " + k.name + "</span>" : place || ""; };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthLabel = (m) => MONTHS[+m.slice(5) - 1] + " " + m.slice(0, 4);
  const phSrc = (id) => A(PH[id].src);

  // Memories: made by TeaTime from ALL the family's photos (not per upload). ai = needs face/scene AI (People, Events); the rest is photo metadata (date, GPS).
  // 3 Dec (May): the type names (label) follow the "TeaTime Stories" deck, slide 6 "Story types": Events → Birthday, Celebration,
  // Outdoors, Meal · Places → Trip, A day out · People → Time together, One person, Pets · Looking back → Month recap, This time last year.
  const MEM = {
    "ev-lily": { kind: "event", label: "Birthday", ai: true, title: "Lily’s 6th birthday", when: "25 Oct 2026", photos: ["birthday", "sofa-dog", "drawing"], from: ["sarah", "ed"], isNew: true },
    "ev-xmas": { kind: "event", label: "Celebration", ai: true, title: "Christmas 2025", when: "December 2025", photos: ["xmas-tree", "xmas-baking", "xmas-star", "xmas-presents", "xmas-dinner", "xmas-nan-hug", "xmas-beach"], from: ["sarah", "ed"] },
    "ev-out": { kind: "event", label: "Outdoors", ai: true, title: "Out and about", when: "Dec 2025 – Jul 2026", photos: ["autumn-dog", "kids-path", "beach", "xmas-beach"], from: ["sarah", "ed"] },
    "ev-tom": { kind: "event", label: "Celebration", ai: true, title: "Tom’s prize day", when: "17 Nov 2026", photos: ["tom-grad", "dinner"], from: ["tom", "ed"], isNew: true, hidden: true },
    "pl-daylesford": { kind: "place", label: "Trip", title: "A weekend in Daylesford", place: "Daylesford", when: "May 2026", photos: ["autumn-dog", "kids-path"], from: ["sarah"], isNew: true },
    "pl-torquay": { kind: "place", label: "A day out", title: "Torquay", place: "Torquay", when: "Dec 2025 and Jul 2026", photos: ["xmas-beach", "beach"], from: ["ed", "sarah"] },
    "pl-queenstown": { kind: "place", label: "Trip", title: "Queenstown in autumn", place: "Queenstown", when: "April 2026", photos: ["nz-lake", "nz-path"], from: ["ed"] },
    // "Looking back" (date-only memories), in rail order: A year ago first, then the Story, then one Month card per finished month (added below).
    "tl-xmas": { kind: "timeline", label: "This time last year", title: "This time last year", when: "December 2025", photos: ["xmas-tree", "xmas-baking", "xmas-presents", "xmas-beach"], from: ["sarah", "ed"] },
    "tl-six": { kind: "timeline", label: "Story", title: "Six months with the Johnsons", when: "May – Oct 2026", photos: ["autumn-dog", "kids-path", "newborn", "sofa-dog", "beach", "drawing", "dinner", "birthday"], from: ["sarah"], isNew: true, chapters: true },
  };
  if (!FLAGS_ON) { delete PH["nz-lake"]; delete PH["nz-path"]; delete MEM["pl-queenstown"]; } // hidden with the flags (above)
  // A Month memory for every finished month with 2+ photos, newest first. The current month (November 2026) gets one once it ends; quiet months are skipped.
  const THIS_MONTH = "2026-11", MONTH_FROM = { "2026-10": ["ed", "sarah"], "2025-12": ["sarah", "ed"] };
  [...new Set(Object.values(PH).map((p) => p.m))].filter((m) => m < THIS_MONTH).sort().reverse().forEach((m) => {
    const photos = Object.keys(PH).filter((id) => PH[id].m === m);
    if (photos.length < 2) return;
    MEM["tl-" + m] = { kind: "timeline", label: "Month recap", title: monthLabel(m), when: monthLabel(m), photos, from: MONTH_FROM[m] || ["sarah"] };
  });
  // When the date is already the title (Month cards), don't repeat it underneath.
  const whenOf = (m) => (m.when === m.title ? "" : m.when);
  const memSub = (m) => [whenOf(m), m.photos.length + " photos", !whenOf(m) && m.from.length ? "from " + names(m.from) : ""].filter(Boolean);
  // One person memory for everyone named on the phones who is in 2+ photos.
  ["lily", "leo", "mia", "sarah", "ed", "tom", "lisa"].forEach((p) => {
    const photos = Object.keys(PH).filter((id) => PH[id].people.includes(p));
    if (photos.length < 2) return;
    const ms = photos.map((id) => PH[id].m).sort(), short = (m) => MONTHS[+m.slice(5) - 1].slice(0, 3) + " " + m.slice(0, 4);
    MEM["p-" + p] = { kind: "person", label: "One person", ai: true, person: p, title: PEOPLE[p].you ? "You, Lisa" : PEOPLE[p].name, when: ms[0] === ms[ms.length - 1] ? short(ms[0]) : short(ms[0]) + " – " + short(ms[ms.length - 1]), photos, from: [] };
  });
  const memOrder = { person: 0, event: 1, place: 2, timeline: 3 };

  // Moments = what someone sent (unchanged by memories). The bulk upload is one moment with 100 photos.
  const P = (src, o) => ({ type: "photo", src: A(src), o: o || "l" });
  // A video: a clip in assets/ + its cover (the still shown on cards and before it plays). Swap in the family's own phone videos any time.
  // Real short clips from Pexels (free under the Pexels licence; stock people stand in for the family, like the sample photos).
  // dur = the clip's length in seconds, shown before the file reports its own.
  const CLIP_SECS = { "clip-lunch-l.mp4": 13, "clip-presents-l.mp4": 14, "clip-drawing-p.mp4": 7, "clip-tom-p.mp4": 19, "clip-dog-l.mp4": 18 };
  const VID = (clip, poster, o) => ({ type: "video", src: A(clip), poster: A(poster), o: o || "l", dur: CLIP_SECS[clip] || 10 });
  const MOMENTS = {
    "m-bulk": { by: "sarah", date: "Yesterday", caption: "Three months of us, in one go.", isNew: true, bulk: true, range: "Aug – Oct 2026",
      memories: ["tl-six", "ev-lily"], items: [] }, // 8 Dec: only memories with photos from Aug – Oct (the upload is the last 3 months)
    "m-may": { by: "may", date: "12 Oct 2026", caption: "We always enjoy regular visits from Leckie — the kids love the lake!",
      items: [P("photo-kids-path.jpg"), P("photo-autumn-dog.jpg"), P("photo-sarah-3.jpg", "p"), P("photo-beach.jpg"), P("photo-ed-1.jpg")] },
    "m-ed-video": { by: "ed", date: "11 Oct 2026", caption: "Sunday lunch at ours — Lisa, you were missed! Here’s the toast.",
      items: [VID("clip-lunch-l.mp4", "poster-lunch.jpg")] },
    "m-cake": { by: "sarah", date: "25 Oct 2026", caption: "Six candles, one big breath — happy birthday, Lily!", items: [P("photo-birthday.jpg")] },
    "m-autumn": { by: "tom", date: "10 Oct 2026", caption: "Biscuit’s first proper walk in the leaves.", items: [P("photo-autumn-dog.jpg")] },
    "m-drawing": { by: "sarah", date: "9 Oct 2026", caption: "Mia drew our whole family for you, Grandma — that’s you in the middle!", items: [P("photo-drawing.jpg", "p")] },
    "m-dinner": { by: "ed", date: "4 Oct 2026", caption: "Everyone round the table for Dad’s birthday.", items: [P("photo-ed-1.jpg")] },
    "m-may-sofa": { by: "may", date: "4 Oct 2026", caption: "Rosie has claimed the couch again.", items: [P("photo-sofa-dog.jpg")] },
    "m-newborn": { by: "sarah", date: "18 Sep 2026", caption: "Quiet morning with the little one.", items: [P("photo-sarah-3.jpg", "p")] },
    "m-tom-new": { by: "tom", date: "Today", caption: "Got the science prize at school today!", items: [P("photo-tom-grad.jpg", "p")], isNew: true, hidden: true },
    // Longest captions allowed on the phone (250 characters): one landscape, one portrait.
    "m-long-l": { by: "may", date: "15 Nov 2026", caption: "Mum, we finally made it back to the little beach near Anglesea where you used to take us every summer. The kids built a sandcastle with a moat, Ed fell asleep under the umbrella, and we all agreed the fish and chips are still the best on the coast!", items: [P("photo-beach.jpg"), P("xmas-beach.jpg")] },
    "m-long-p": { by: "sarah", date: "13 Nov 2026", caption: "Found this one from Christmas and it made me cry a little. Lily still talks about that big hug every time we drive past your street. She asked if we can visit again before the holidays, so of course I said yes. Love you heaps, see you very soon.", items: [P("xmas-nan-hug.jpg", "p")] },
    "m-vid-p": { by: "tom", date: "16 Nov 2026", caption: "Going up on stage for the science prize — Mum filmed it!", items: [VID("clip-tom-p.mp4", "poster-tom.jpg", "p")] },
    "m-mix": { by: "sarah", date: "15 Nov 2026", caption: "Our weekend away: a few photos and a couple of videos.", items: [P("photo-autumn-dog.jpg"), VID("clip-dog-l.mp4", "poster-dog.jpg"), P("photo-sarah-3.jpg", "p"), VID("clip-drawing-p.mp4", "poster-drawing.jpg", "p"), P("photo-beach.jpg")] },
    // Every shape a phone sends, in one moment: 16:9, 4:3, 3:2, square, 3:4, 9:16, panorama.
    "m-shapes": { by: "may", date: "14 Nov 2026", caption: "All sorts of shapes from our trip — the TV shows each one whole.", items: [P("photo-kids-path.jpg"), P("shape-43.jpg"), P("photo-sofa-dog.jpg"), P("xmas-tree.jpg"), P("photo-drawing.jpg", "p"), P("xmas-star.jpg", "p"), P("shape-pano.jpg")] },
    "m-tom-video": { by: "tom", date: "2 Nov 2026", caption: "Biscuit learning to fetch (sort of).", items: [VID("clip-dog-l.mp4", "poster-dog.jpg")] },
    "m-may-video": { by: "may", date: "19 Oct 2026", caption: "Mia showing you her drawing — she made you a card too!", items: [VID("clip-drawing-p.mp4", "poster-drawing.jpg", "p")] },
    // Last Christmas: older moments, further back than Recent.
    "m-xmas-tree": { by: "sarah", date: "20 Dec 2025", caption: "Tree’s up! Lily put the star on (with a little help).", items: [P("xmas-tree.jpg"), P("xmas-star.jpg", "p")] },
    "m-xmas-baking": { by: "may", date: "22 Dec 2025", caption: "The gingerbread production line is open.", items: [P("xmas-baking.jpg")] },
    "m-xmas-day": { by: "ed", date: "25 Dec 2025", caption: "Christmas lunch at Mum’s — what a feast.", items: [P("xmas-dinner.jpg"), P("xmas-presents.jpg"), P("xmas-nan-hug.jpg", "p")] },
    "m-xmas-video": { by: "ed", date: "25 Dec 2025", caption: "Leo opening the big present. Worth the wait!", items: [VID("clip-presents-l.mp4", "poster-presents.jpg")] },
    "m-boxing": { by: "tom", date: "26 Dec 2025", caption: "Boxing Day swim at Torquay — freezing!", items: [P("xmas-beach.jpg")] },
    // Cheltenham Manor's posts for Margaret (care community TV only; placeholder photos repeat).
    "c-concert": { fam: "community", by: "activities", date: "17 Nov 2026", caption: "Margaret enjoyed the garden concert this afternoon — a lovely sing-along!", items: [P("photo-ed-1.jpg")], isNew: true },
    "c-scones": { fam: "community", by: "activities", date: "14 Nov 2026", caption: "Scone morning in the Lakeside kitchen. Margaret was in charge of the jam!", items: [P("xmas-baking.jpg")] },
    "c-dog": { fam: "community", by: "priya", date: "11 Nov 2026", caption: "Biscuit the therapy dog came to visit. Margaret didn’t want to let him go.", items: [P("photo-sofa-dog.jpg")] },
    "c-music": { fam: "community", by: "activities", date: "6 Nov 2026", caption: "Music afternoon in the lounge — Margaret led the singing.", items: [VID("clip-lunch-l.mp4", "poster-lunch.jpg")] },
    // The other two families on this TV (placeholder photos repeat).
    "m-linh-1": { fam: "nguyens", by: "linh", date: "16 Nov 2026", caption: "Bánh xèo night — the kids flipped their own!", items: [P("xmas-dinner.jpg"), P("xmas-baking.jpg")] },
    "m-nam-1": { fam: "nguyens", by: "nam", date: "8 Nov 2026", caption: "Morning walk before the rain came in.", items: [P("photo-kids-path.jpg")] },
    "m-mai-video": { fam: "nguyens", by: "mai", date: "1 Nov 2026", caption: "Bà, this song is for you!", items: [VID("clip-drawing-p.mp4", "poster-drawing.jpg", "p")] },
    "m-linh-2": { fam: "nguyens", by: "linh", date: "20 Oct 2026", caption: "Mai’s first day at big school.", items: [P("photo-sarah-3.jpg", "p")] },
    "m-henry-1": { fam: "wilsons", by: "henry", date: "14 Nov 2026", caption: "Back on the boat for the first time since winter.", items: [P("photo-beach.jpg"), P("xmas-beach.jpg")] },
    "m-grace-1": { fam: "wilsons", by: "grace", date: "3 Nov 2026", caption: "The garden is finally blooming.", items: [P("photo-autumn-dog.jpg")] },
    "m-henry-video": { fam: "wilsons", by: "henry", date: "24 Oct 2026", caption: "Grandpa’s famous card trick, filmed at last.", items: [VID("clip-lunch-l.mp4", "poster-lunch.jpg")] },
  };
  // Sarah's 100 photos, Aug – Oct 2026 (8 Dec: the first upload is the best 100 from the last 3 months; placeholder photos repeat). Grouped by month for the opened view.
  const BULK_MONTHS = [["2026-10", 36], ["2026-09", 34], ["2026-08", 30]];
  (function () {
    const pool = ["beach", "autumn-dog", "dinner", "sofa-dog", "birthday", "kids-path", "drawing", "newborn"];
    let k = 0;
    BULK_MONTHS.forEach(([m, n]) => {
      for (let i = 0; i < n; i++) {
        const ph = PH[pool[k++ % pool.length]];
        const day = Math.max(1, 28 - Math.floor((i * 27) / n));
        MOMENTS["m-bulk"].items.push({ type: "photo", src: A(ph.src), o: ph.o || "l", date: day + " " + MONTHS[+m.slice(5) - 1].slice(0, 3) + " " + m.slice(0, 4), m, idx: MOMENTS["m-bulk"].items.length });
      }
    });
  })();
  /* ----- Family timeline (Timeline Home, 25 Nov) -----
     A story = everything the family sent from the same day (and place), whoever sent it. Each person's part (c) keeps
     their own caption. A story sent by 2+ people is "shared". title null = nobody named it on the phone → its date is the title.
     later: Kate's part only appears once she joins (Simulate). fam "community" = the care home's posts (care TV only). */
  const TL_RAW = [
    { id: "tl-xmas", tod: "Afternoon", m: "2025-12", d: 25, title: "Christmas at Mum’s", place: "Box Hill", c: [
      { by: "sarah", cap: "Tree’s up! Lily put the star on (with a little help).", items: [P("xmas-tree.jpg"), P("xmas-star.jpg", "p"), P("xmas-baking.jpg")] },
      { by: "ed", cap: "Christmas lunch at Mum’s — what a feast. Leo couldn’t wait for the big present.", items: [P("xmas-dinner.jpg"), VID("clip-presents-l.mp4", "poster-presents.jpg"), P("xmas-nan-hug.jpg", "p")] },
      { by: "kate", later: true, cap: "Thanks for having us, Mum! The kids haven’t stopped talking about it.", items: [P("xmas-presents.jpg"), P("photo-drawing.jpg", "p"), P("photo-sarah-3.jpg", "p")] }] },
    { id: "tl-boxing", tod: "Morning", m: "2025-12", d: 26, title: "Boxing Day swim", place: "Torquay", c: [
      { by: "tom", cap: "Boxing Day swim at Torquay — freezing!", items: [P("xmas-beach.jpg")] }] },
    { id: "tl-queenstown", flagsDemo: true, tod: "Morning", m: "2026-04", d: 18, title: "Queenstown in autumn", place: "Queenstown", c: [
      { by: "ed", cap: "Our first family trip overseas! The lake was freezing, but Leo and Mia walked all the way round it.", items: [P("shape-43.jpg"), P("photo-kids-path.jpg")] }] },
    { id: "tl-daylesford", tod: "Afternoon", m: "2026-05", d: 10, title: "A weekend in Daylesford", place: "Daylesford", c: [
      { by: "sarah", cap: "Leaves everywhere and two very happy kids.", items: [P("photo-autumn-dog.jpg"), P("photo-kids-path.jpg")] },
      { by: "tom", cap: "Biscuit’s first proper walk in the leaves.", items: [VID("clip-dog-l.mp4", "poster-dog.jpg")] }] },
    { id: "tl-june", tod: "Morning", m: "2026-06", d: 21, title: null, c: [
      { by: "sarah", cap: "Quiet morning with the little one. Rosie wouldn’t leave her side.", items: [P("photo-sarah-3.jpg", "p"), P("photo-sofa-dog.jpg")] }] },
    { id: "tl-torquay", tod: "Evening", m: "2026-07", d: 14, title: "Picnic at Torquay", place: "Torquay", c: [
      { by: "ed", cap: "Fish and chips on the sand, and nobody wanted to go home.", items: [P("shape-pano.jpg"), P("photo-beach.jpg")] },
      { by: "sarah", cap: "Mia found a crab and named it Kevin.", items: [P("xmas-beach.jpg")] }] },
    { id: "tl-lakewalk", tod: "Morning", m: "2026-08", d: 9, title: null, place: "Lake Wendouree", c: [
      { by: "kate", later: true, cap: "Leo and Mia held hands all the way round the lake.", items: [P("shape-43.jpg"), P("photo-kids-path.jpg")] }] },
    { id: "tl-drawing", tod: "Afternoon", m: "2026-09", d: 9, title: "Mia’s drawing for Grandma", c: [
      { by: "sarah", cap: "Mia drew our whole family for you, Grandma — that’s you in the middle!", items: [P("photo-drawing.jpg", "p"), P("photo-sarah-3.jpg", "p"), P("photo-tom-grad.jpg", "p")] },
      { by: "may", cap: "She made you a card too — here she is showing it off.", items: [VID("clip-drawing-p.mp4", "poster-drawing.jpg", "p")] }] },
    { id: "tl-dinner", tod: "Evening", m: "2026-10", d: 4, title: "Dad’s birthday dinner", c: [
      { by: "ed", cap: "Everyone round the table for Dad’s birthday. Here’s the toast!", items: [P("photo-ed-1.jpg"), VID("clip-lunch-l.mp4", "poster-lunch.jpg")] }] },
    { id: "tl-lake", tod: "Afternoon", m: "2026-10", d: 12, title: null, c: [
      { by: "may", cap: "We always enjoy regular visits from Leckie — the kids love the lake!", items: [P("photo-kids-path.jpg"), P("photo-autumn-dog.jpg")] }] },
    { id: "tl-lily", tod: "Afternoon", m: "2026-10", d: 25, title: "Lily’s 6th birthday", c: [
      { by: "sarah", cap: "Six candles, one big breath — happy birthday, Lily!", items: [P("photo-birthday.jpg"), P("photo-sofa-dog.jpg")] },
      { by: "ed", cap: "Cake first, presents second. Lily’s rules.", items: [P("xmas-star.jpg", "p"), P("xmas-nan-hug.jpg", "p"), P("photo-ed-1.jpg")] },
      { by: "kate", later: true, cap: "Sorry we were late — we brought extra balloons!", items: [P("xmas-presents.jpg")] }] },
    // 8 Dec (May): only for Design options → Stories → One: the family's only story in the last 3 months, 5 photos.
    { id: "tl-lily-all", fewOne: true, tod: "Afternoon", m: "2026-10", d: 25, title: "Lily’s 6th birthday", c: [
      { by: "sarah", cap: "Six candles, one big breath — happy birthday, Lily!", items: [P("photo-birthday.jpg"), P("photo-sofa-dog.jpg")] },
      { by: "ed", cap: "Cake first, presents second. Lily’s rules.", items: [P("xmas-star.jpg", "p"), P("xmas-nan-hug.jpg", "p"), P("xmas-presents.jpg")] }] },
    { id: "tl-anglesea", tod: "Afternoon", m: "2026-11", d: 15, title: "Back to Anglesea", place: "Anglesea", c: [
      { by: "may", cap: "Mum, we finally made it back to the little beach near Anglesea where you used to take us every summer. The kids built a sandcastle with a moat, Ed fell asleep under the umbrella, and we all agreed the fish and chips are still the best on the coast!", items: [P("photo-beach.jpg"), P("xmas-beach.jpg")] }] },
    { id: "tl-prize", tod: "Morning", m: "2026-11", d: 16, title: "Tom’s science prize", c: [
      { by: "tom", cap: "Got the science prize at school today!", items: [P("photo-tom-grad.jpg", "p")] },
      { by: "sarah", cap: "Going up on stage — I filmed it!", items: [VID("clip-tom-p.mp4", "poster-tom.jpg", "p")] }] },
    // Cheltenham Manor's posts, as stories on Margaret's timeline (care TV only)
    { id: "tl-c-dog", tod: "Morning", fam: "community", m: "2026-11", d: 11, title: "Biscuit the therapy dog", c: [{ by: "priya", cap: "Biscuit came to visit. Margaret didn’t want to let him go.", items: [P("photo-sofa-dog.jpg")] }] },
    { id: "tl-c-scones", tod: "Morning", fam: "community", m: "2026-11", d: 14, title: "Scone morning", c: [{ by: "activities", cap: "Scone morning in the Lakeside kitchen. Margaret was in charge of the jam!", items: [P("xmas-baking.jpg")] }] },
    { id: "tl-c-concert", tod: "Afternoon", fam: "community", m: "2026-11", d: 17, title: "Garden concert", c: [{ by: "activities", cap: "Margaret enjoyed the garden concert this afternoon — a lovely sing-along!", items: [P("photo-ed-1.jpg"), VID("clip-lunch-l.mp4", "poster-lunch.jpg")] }] },
  ];
  const TLmap = {};
  TL_RAW.forEach((s) => (TLmap[s.id] = s));
  const KATE = { in: false }; // Simulate → "Kate joins and adds her photos"
  const tlParts = (s) => s.c.filter((p) => !p.later || KATE.in);
  // Every photo/video in a story, in order, each knowing who sent it and which part (caption) it belongs to.
  const storyItems = (s) => tlParts(s).flatMap((p, ci) => p.items.map((it) => Object.assign({}, it, { by: p.by, ci })));
  const storyFrom = (s) => [...new Set(tlParts(s).map((p) => p.by))];
  const tlAll = () => TL_RAW.filter((s) => tlParts(s).length && (FLAGS_ON || !s.flagsDemo) && (fewOn() ? s.fewOne : !s.fewOne) && (s.fam !== "community" || isCare())).sort((a, b) => (a.m + pad2(a.d)).localeCompare(b.m + pad2(b.d)));
  // First use (2 Dec, Ed): right after connecting, the moments arrive from the phone. They come newest first, so the latest are
  // there straight away and older ones fill in to the left of the timeline (the story you're on never moves). Until they're all
  // here, the timeline, and everything built from it, shows only what has arrived.
  const FIRST = { by: "may", t0: 0, greet: false, greetId: null, doneAt: 0 }; // who connected the TV, how many moments are coming
  // about 40 s for 100 in the prototype (8 Dec: the first upload is the best 100 photos from the last 3 months; it was 128 from 12, then 100 from 6), fast at first
  const q = new URLSearchParams(location.search);
  // ?arrive=0.4 holds the arrival at 40% (the review page shows the loading state this way)
  const ARRIVE_AT = q.has("arrive") ? Math.min(1, Math.max(0, parseFloat(q.get("arrive")) || 0)) : null;
  const arrived = () => { if (!FIRST.t0) return FIRST.total; if (ARRIVE_AT != null) return Math.round(9 + (FIRST.total - 9) * ARRIVE_AT); const k = Math.min(1, (performance.now() - FIRST.t0) / 40000); return Math.round(9 + (FIRST.total - 9) * (1 - Math.pow(1 - k, 1.6))); };
  const arriving = () => !!FIRST.t0 && arrived() < FIRST.total;
  const tlStories = () => { const all = tlAll(); if (!arriving()) return all; const n = Math.max(1, Math.round((all.length * arrived()) / FIRST.total)); return all.slice(all.length - n); };
  function pad2(n) { return String(n).padStart(2, "0"); }
  const storyDate = (s, withYear) => { const y = +s.m.slice(0, 4), mo = +s.m.slice(5); return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(y, mo - 1, s.d).getDay()] + " " + s.d + " " + MONTHS[mo - 1] + (withYear ? " " + y : ""); };
  const storyTitle = (s) => s.title || storyDate(s);
  const storyCover = (s) => { const its = storyItems(s), l = its.find((x) => x.type === "photo" && x.o !== "p") || its[0]; return l.poster || l.src; };
  const storyNewFrom = (s) => (KATE.in && s.c.some((p) => p.later) ? "kate" : null);

  // On Margaret's TV the Johnsons are "Margaret's family" (the phone names a care family after the resident).
  const famName = (fam) => (isCare() && fam.id === "johnsons" ? "Margaret’s family" : fam.name);
  const FAMILY_OF = (m) => (m && m.fam === "community" ? TV.community : famName(FAMILIES.find((f) => f.id === ((m && m.fam) || "johnsons")) || FAMILIES[0]));
  const thumbOf = (m) => m.thumb || m.items[0].poster || m.items[0].src;
  // "1 photo", "5 photos", "Video", "3 photos · 2 videos"
  const countLabel = (m) => {
    const v = m.items.filter((x) => x.type === "video").length, p = m.items.length - v;
    if (!p) return v === 1 ? "Video" : v + " videos";
    return (p === 1 ? "1 photo" : p + " photos") + (v ? " · " + (v === 1 ? "1 video" : v + " videos") : "");
  };

  /* ================= Storage + design options ================= */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("teatime.tv." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("teatime.tv." + k, JSON.stringify(v)); } catch (e) {} },
  };
  // Memories on Home (29 Nov): design A only, every memory type its own rail. B (a Memories space) and C (featured + one rail) were removed.
  const launch = false; // the "launch version" (no AI: no People, no Events) was a review-panel option until 26 Nov; removed
  TV = TVS[q.get("tv") === "care" || (!q.has("tv") && store.get("tv", "home") === "care") ? "care" : "home"];
  // Home is the family timeline (25 Nov: the Classic immersive-list Home was removed; its rails live on under the timeline, Show → All).
  const TLV = { view: "months", filter: "all" }; // timeline: Months or Years; which rails the Show chips picked
  // The timeline's look: Playhead + Depth (2 Dec, Ed; the only one since 3 Dec). Tried and removed along the way: Line, Month
  // mosaic, Film reel, Tea vine, Photo string, Scrapbook (with its photo diary), Playhead carousel, Depth corridor (git history).
  // Where the Show filters live (26 Nov, to compare): chips under the timeline, or buttons at the top (each button its own page)
  TLV.tabs = "chips"; // 1 Dec: the Show filters are chips under the timeline (the "buttons at the top" option was removed)
  // 29 Nov, ideas from the client's "Next Look and Feel" deck, as options next to ours (our designs stay the default):
  // hero: where Play the timeline and Months/Years sit · play: how a story plays · idle: what Home shows when left alone
  const pick = (k, sk, d, ok) => { const v = q.get(k) || store.get(sk, d); return ok.includes(v) ? v : d; };
  // 1 Dec (May): how things play is no longer an option. When you choose to watch — Play the timeline, a story, a memory — it
  // plays as Prints on a table. What plays by itself in the hero (Cinematic) and a moment (one upload) use our transitions
  // (Push, Zoom, Doors, Iris, Blinds, Fade), as does the slideshow at rest.
  // The wall shows at rest after the timeline and after memories (collections), never as a moment's own wall unless it's a big
  // upload (12+ photos). A care TV keeps the slideshow: one photo at a time with its caption is easier to follow.
  // 2 Dec (May): at rest after the timeline, a story or a memory → the memory wall; after a moment → the slideshow; care TV → slideshow
  // First use, the words (3 Dec, May chose A, Ed's line; B "on their way" and C "big screen" were the other options). Home
  // greets the person by name; a neutral line, never "Sarah sent Ed…" (whoever uploads may be the one watching, testing their
  // own TV first). The button plays what has arrived.
  const FIRST_WORDS = { cta: "Watch While You Wait", quote: (n) => "You’ve got " + n + " family moments from the last 3 months." };
  // 3 Dec (May): the arriving status sits above the title (chosen over the top-bar pill; ?arr=top still shows the pill)
  TLV.arrpos = q.get("arr") === "top" ? "top" : "title";
  // 8 Dec (client: in Months, you should always know which year you're in; May chose "Pinned left"): a year marker sits on
  // the line where each year starts (and one where the line begins), so the months keep their years as you walk back, and
  // the year you're on is pinned at the far left of the line, rolling over when you cross into another year. Tried and
  // removed the same day: the month you're on reading "Jun 2026" at the playhead; and before (the year only on the first
  // month and on January).
  // 3 Dec (Ed, Peter): how a story plays. "into": each photo comes in full screen, then zooms out into its place in a collage
  // that fills the screen; the whole collage holds at the end. "prints": the earlier prints on a table, kept to compare.
  // 3 Dec (May): Prints is hidden for now: everything you choose to watch plays Into the collage. Its code stays; PRINTS_ON = true
  // brings back the choice (review panel → Story, ?play=prints).
  const PRINTS_ON = false;
  // 8 Dec (May): the first upload covers the last 3 months, and it must work the same however much the family has, so the
  // engineers have one rule. Two cases to compare (Design options → Stories): "off", lots of stories (the usual 100 photos);
  // "one", a single story in the 3 months (5 photos, Lily's 6th birthday, 25 Oct). Either way the line shows the 3 months
  // (September, October, November), the empty ones dim. May, 8 Dec: one card on its own isn't good, but nothing tried for
  // it has worked yet: Stack (photos fanned out behind the card) looked like more stories you can't reach, Collage didn't
  // work, and its photos as the cards broke the rule (May, 8 Dec: lots of stories show one card
  // each, so one story must too); a Today card with a code at the end of the line wasn't liked either. So (May, 8 Dec): one
  // story looks like a framed print (May chose the Frame, 8 Dec; Calendar and Spotlight were tried). 8 Dec (May): the motion must
  // be the same as with lots of stories, in Months and Years, so it IS the timeline (the same cards, line, playhead, month
  // name behind, pinned year, Depth lift), only styled: the card a framed print, the 3 months spread out, nothing on the
  // empty months. Years: the same card on its year. tlOne() marks the row "is-one".
  TLV.few = pick("few", "tlfew", "off", ["off", "one"]);
  // How the opening ends (client, 8 Dec: "less explosive, more like butterflies fluttering/flying away", to compare):
  // burst = the logo bursts into butterflies (2 Dec); flutter = they lift off the logo one by one and drift away, slower and softer
  TLV.fly = pick("fly", "openfly", "burst", ["burst", "flutter"]);
  const fewOn = () => TLV.few !== "off";
  const tlOne = () => tlAll().length === 1; // the whole timeline (not just what has arrived) is one story
  Object.defineProperty(FIRST, "total", { get: () => (fewOn() ? 5 : 100) });
  TLV.play = PRINTS_ON ? pick("play", "tlplay", "into", ["into", "prints"]) : "into";
  // 7 Dec (client: "confirm how long each photo stays on screen"; May chose after testing 6–12 s and 10–20 s): a story's or a
  // memory's photo 8 s, the finished collage 15 s. The switches to try others are gone.
  const PHOTO_S = 8, COLLAGE_S = 15;
  // Portraits that gather side by side are one moment, not two or three photos: the group gets the photo's time plus 2 s for
  // each portrait after the first (8 s alone, 2 together 10 s, 3 together 12 s), so a story never drags. A video plays its length.
  const shotTime = (shots, i) => {
    const sh = shots[i], P = PHOTO_S;
    if (sh.kind === "board") return COLLAGE_S;
    if (sh.kind !== "full") return null;
    const n = sh.group ? shots.filter((s) => s.group === sh.group).length : 1;
    return n > 1 ? (P + 2 * (n - 1)) / n : P;
  };
  // 3 Dec (May, chosen from four tried: arrow, arrow + what's below, peek, remote key): the sign there is more below the
  // timeline is the round arrow with "More below" beside it, in the middle under the timeline cards. The arrow bobs twice when
  // Home opens; Down (or clicking it) goes to the chips and rails, where it fades away (and while the timeline plays itself).
  // 3 Dec (May): "More below" on top, the timeline's pink glowing arrow under it, pointing at the bottom edge of the screen.
  // 7 Dec (Ed liked "More below" but found it too prominent and too close to where you scroll; May, from a reference site):
  // a small circle with a down arrow, centred at the bottom, under the timeline with room to breathe. It floats all the time:
  // it rests, rises a little and dims, rests, and comes back down white (2.2 s), so it is clear there is more without words.
  // A soft dark shade along the bottom keeps it readable over any photo. Both go once you move down (or in Cinematic Mode);
  // clicking it goes down to the chips. (Peek and a corner arrow were tried the same day; May chose this.)
  const moreBelowHtml = (j) => '<div class="mb-shade" aria-hidden="true"></div><div class="mb-float" data-jump="' + j + '" title="More below" aria-label="More below">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></div>';
  // For you (30 Nov): two designs, Stamps and Orbit (they used to follow the timeline look). Hidden for now (FORYOU_ON).
  TLV.foryou = "stamps";
  const FORYOU_ON = false; // 2 Dec (May): For you is hidden on every look for now, to come back to later. Its code stays; true brings it back as before.
  const PACE = () => (isCare() ? 1.5 : 1); // care TV (memory loss): everything plays 1.5× slower and captions type slower
  const AUTO = { last: 0, wait: 5000, lastStep: 0, cinema: false, timer: null }; // the Cinematic look on Home (see Cinematic Mode)
  const CINE = { on: false, paused: false, t: null, last: 0 }; // Cinematic Mode: Play the timeline (7 Dec)
  const visibleMem = (id) => MEM[id] && !MEM[id].hidden && (!launch || !MEM[id].ai);
  const memIds = (kind) => Object.keys(MEM).filter((id) => visibleMem(id) && (!kind || MEM[id].kind === kind));
  const newestMems = () => memIds().sort((a, b) => (MEM[b].madeAt || 0) - (MEM[a].madeAt || 0) || (MEM[b].isNew ? 1 : 0) - (MEM[a].isNew ? 1 : 0));

  /* ================= Helpers ================= */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const stage = $("#stage");
  const pad = (n) => String(n).padStart(2, "0");
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const clock12 = (d) => (d.getHours() % 12 || 12) + ":" + pad(d.getMinutes());
  const timeLabel = (d) => clock12(d) + " " + (d.getHours() < 12 ? "am" : "pm");
  const dateLabel = (d) => DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
  const mmss = (s) => Math.floor(s / 60) + ":" + pad(Math.floor(s % 60));
  const DOT = "  ·  ";
  const names = (ids) => { const n = ids.map((p) => PEOPLE[p].name); return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + " and " + n[n.length - 1]; };
  const faceStyle = (p) => { const f = PEOPLE[p].face; return f ? "background-image:url(" + A(f[0]) + ");background-size:" + f[3] + "%;background-position:" + f[1] + "% " + f[2] + "%" : "background-image:url(" + PEOPLE[p].avatar + ");background-size:cover"; };

  const glows = '<div class="glow-purple"></div><div class="glow-coral"></div>';
  const brand = '<div class="brand"><img src="' + A("logo-emblem.svg") + '" alt=""><span>TeaTime</span></div>';
  const chip = (focusable) =>
    '<div class="chip"' + (focusable ? ' data-f data-act="thistv" id="chip"' : "") + '><span class="sep" data-clock>' + timeLabel(new Date()) + DOT + TV.name + '</span><img src="' + TV.owner + '" alt=""></div>';
  const topbar = (withChip, focusableChip) => '<div class="topbar">' + brand + (withChip ? chip(focusableChip) : "") + "</div>";
  const topbarCompact = '<div class="topbar compact">' + brand + "</div>";
  const chev = '<img src="' + A("icon-chevron-left.svg") + '" alt="">';
  const chevR = '<img src="' + A("icon-chevron-right.svg") + '" alt="">';
  const playIc = '<img src="' + A("icon-play.svg") + '" alt="" style="width:26px;height:26px">';
  const steps = (list) => '<div class="steps">' + list.map((t, i) => '<div class="step"><b>' + (i + 1) + "</b>" + t + "</div>").join("") + "</div>";

  /* ================= Focus engine (spatial, for simple screens) ================= */
  let focused = null;
  function setFocus(el) {
    if (!el || el === focused) return;
    if (focused) focused.classList.remove("is-focus");
    focused = el;
    el.classList.add("is-focus");
    keepInView(el);
    if (screen && screen.onFocus) screen.onFocus(el);
  }
  // Simple list screens (This TV, a family) slide up when the focused item would go below the bottom edge, and back down
  // when it goes above the top bar — so a long list (many families, many members) is never cut off.
  function keepInView(el) {
    const page = el.closest(".page"); if (!page || el.closest(".dialog-back")) return;
    const st = stage.getBoundingClientRect(), s = st.height / 1080, r = el.getBoundingClientRect();
    const top = (r.top - st.top) / s, bottom = (r.bottom - st.top) / s, cur = page._dy || 0;
    let dy = cur;
    // Back on the top row → back to the very top, so the screen's title shows again
    const above = $$("[data-f]", page).some((x) => x !== el && x.getBoundingClientRect().bottom <= r.top + 2);
    if (!above) dy = 0;
    else if (bottom > 1016) dy = cur - (bottom - 1016);
    else if (top < 210) dy = Math.min(0, cur + (210 - top));
    if (dy !== cur) { page._dy = dy; page.style.transform = "translateY(" + dy + "px)"; }
  }
  function focusables() { return $$("[data-f]", stage).filter((el) => el.offsetParent !== null); }
  function moveFocus(dir) {
    const scope = $(".dialog-back", stage) || stage;
    const list = $$("[data-f]", scope).filter((el) => el !== focused && el.offsetParent !== null);
    if (!focused) { if (list[0]) setFocus(list[0]); return; }
    const r = focused.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of list) {
      const b = el.getBoundingClientRect();
      const dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy;
      let main, cross;
      if (dir === "left") { if (b.right > r.left + 2) continue; main = -dx; cross = Math.abs(dy); }
      else if (dir === "right") { if (b.left < r.right - 2) continue; main = dx; cross = Math.abs(dy); }
      else if (dir === "up") { if (b.bottom > r.top + 2) continue; main = -dy; cross = Math.abs(dx); }
      else { if (b.top < r.bottom - 2) continue; main = dy; cross = Math.abs(dx); }
      // Something straight above/below (or beside) — overlapping the focused item — wins over a closer-looking one off to the side,
      // so Up from a wide button lands on the row just above it, not two rows up
      const overlap = dir === "up" || dir === "down" ? b.right > r.left + 2 && b.left < r.right - 2 : b.bottom > r.top + 2 && b.top < r.bottom - 2;
      const score = main + (overlap ? cross * 0.1 : cross * 2.2);
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) setFocus(best);
  }
  function press(el) {
    if (!el) return;
    el.classList.add("is-press");
    setTimeout(() => el.classList.remove("is-press"), 140);
    if (screen && screen.act) screen.act(el.dataset.act, el);
  }

  /* ================= Toasts ================= */
  let toastTimer = null;
  function clearToast(animate) {
    clearTimeout(toastTimer);
    const t = $(".toast", stage);
    if (!t) return;
    if (animate) { t.classList.add("is-out"); setTimeout(() => t.remove(), 350); } else t.remove();
  }
  function simpleToast(title, sub, ms) {
    clearToast();
    const t = document.createElement("div");
    t.className = "toast simple";
    t.innerHTML = "<div><b>" + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>";
    stage.appendChild(t);
    toastTimer = setTimeout(() => clearToast(true), ms || 3000);
  }

  /* ================= Setup screens ================= */
  const S = {};
  let screen = null;
  // 2 Dec (May): a first visit to the prototype starts connected, so the opening (butterflies) lands on Home and reviewers
  // see the timeline straight away. The set-up screens (QR, code, Who's watching?, Welcome, First viewing) are in the
  // review panel; "Reset (TV not connected)" shows the real first screen.
  // 1 Dec (May): every fresh open of the link lands on Home after the butterflies, even if an earlier Reset or Sign out saved
  // "not connected" in this browser. Reset and Sign out still show the QR screen for the rest of that visit.
  let paired = true; store.set("paired", true);

  // Opening (2 Dec, Ed: "one cohesive journey from launch to home"; 7 Dec: the logo and the words are now the phone app's own).
  // About 6 s; any key skips straight on.
  //   0–3.7 s  the same opening as the phone (opening.js, shared with the mobile repo, copied from a recording of the real app):
  //            a petal fans out into a turning flower, folds into the TeaTime logo, then the logo slides left as "TeaTime"
  //            draws in beside it and "Your family is waiting" fades in under it
  //   4.15 s   the logo gathers itself (a little swell)
  //   4.4 s    it bursts: a flash, and the logo becomes many small TeaTime logos that fly out all round like butterflies,
  //            wings beating, growing as they come towards you; gold sparkles drift after them; the name fades
  //   4.85 s   Home (or the QR screen) appears behind them; the last ones leave the screen at about 6 s
  // The butterflies are the logo itself (Ed: the logo is a butterfly), not drawn butterflies (26–29 Nov, replaced 2 Dec).
  // ?frame=2.8 freezes the opening at that second (the storyboard on the review page uses it).
  const OPEN = { scale: 3.3, charge: 4.15, burst: 4.4, swap: 0.45, flies: 26, sparks: 36 }; // swap: seconds after the burst that Home appears
  const BARE = q.has("bare"); if (BARE) document.body.classList.add("bare", "panel-hidden"); // just the TV (the review page frames the prototype this way)
  const STILL = q.has("still") || q.has("frame") || q.has("arrive"); // review frames: nothing starts by itself (no Cinematic, no ambient)
  const FRAME = q.has("frame") ? Math.max(0, parseFloat(q.get("frame")) || 0) : null;
  function freezeAnims(root, sec) { root.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = Math.max(0, sec * 1000); }); }
  S.splash = {
    html: () => '<div class="scr splash">' + glows + '<div class="op-host"></div></div>',
    mount() {
      const next = paired ? "home" : "connect";
      const run = window.TeaTimeOpening.mount($(".op-host", stage), { scale: OPEN.scale }), brand = run.brand;
      if (FRAME != null) { // the storyboard: draw this one moment and stop
        if (FRAME < OPEN.burst) { run.seek(FRAME); if (FRAME >= OPEN.charge && TLV.fly !== "flutter") brand.classList.add("is-charge"); return; }
        run.seek(window.TeaTimeOpening.END);
        return (TLV.fly === "flutter" ? flutterFlight : logoFlight)(next, FRAME - OPEN.burst);
      }
      if (reduceMotion) { run.seek(window.TeaTimeOpening.END); this.t = setTimeout(() => go(next, true), 2400); return; } // no motion and no burst: the logo and the name, then Home
      if (TLV.fly === "flutter") { this.t2 = setTimeout(() => flutterFlight(next), OPEN.burst * 1000); return; }
      this.t = setTimeout(() => brand.classList.add("is-charge"), OPEN.charge * 1000);
      this.t2 = setTimeout(() => logoFlight(next), OPEN.burst * 1000);
    },
    unmount() { clearTimeout(this.t); clearTimeout(this.t2); },
    key() { clearTimeout(this.t); clearTimeout(this.t2); go(paired ? "home" : "connect", true); return true; },
  };
  // A seeded random, so every opening (and every storyboard frame) flies the same way
  const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // at: seconds since the burst, for a storyboard frame (draw once, no animation)
  function logoFlight(next, at) {
    const frame = at != null, rnd0 = seeded(7), rnd = (a, b) => a + rnd0() * (b - a);
    const brand = $(".op-brand", stage), img = brand && $(".op-logo", brand);
    // The burst starts at the logo itself (left of the name), measured on the 1920 × 1080 stage
    const sr = stage.getBoundingClientRect(), sc = sr.width / 1920 || 1;
    const ir = img ? img.getBoundingClientRect() : null;
    const ox = ir ? (ir.left + ir.width / 2 - sr.left) / sc : 960, oy = ir ? (ir.top + ir.height / 2 - sr.top) / sc : 540;
    if (brand) { // freeze only the burst itself: the opening under it is held at its end
      brand.classList.remove("is-charge"); brand.classList.add("is-burst");
      if (frame) [$(".op-logo", brand), $(".op-words", brand)].forEach((el) => el.getAnimations().forEach((a) => { a.pause(); a.currentTime = at * 1000; }));
    }
    const layer = document.createElement("div");
    layer.className = "bfly";
    const logo = '<img src="' + A("logo-emblem.svg") + '" alt="">';
    layer.innerHTML = '<div class="bfly-veil">' + glows + '</div><div class="bfly-bloom" style="left:' + ox + "px;top:" + oy + 'px"></div>' +
      Array.from({ length: OPEN.sparks }, () => '<i class="bf-spark"></i>').join("") +
      Array.from({ length: OPEN.flies }, () => '<div class="lb"><div class="lb-flap">' + logo + "</div></div>").join("");
    stage.appendChild(layer);
    const n = OPEN.flies, ns = OPEN.sparks;
    const path = (ang, dist, curl) => { const x1 = Math.cos(ang) * dist, y1 = Math.sin(ang) * dist * 0.66; return { ang, x1, y1, cx: x1 * 0.45 - Math.sin(ang) * curl, cy: y1 * 0.45 + Math.cos(ang) * curl * 0.66 }; };
    // An even burst all round the logo; each one curls a little to one side as it flies, flutters, and grows as it comes towards you.
    // They stay nearly upright, tilting into the way they fly, so each still reads as the TeaTime logo.
    const flies = $$(".lb", layer).map((el, i) => Object.assign({ el, s0: rnd(0.2, 0.35), s1: rnd(0.9, 1.9), delay: rnd(0, 260), dur: rnd(1200, 1700), wob: rnd(8, 18), ph: rnd(0, 6.28) },
      path((i / n) * Math.PI * 2 + rnd(-0.14, 0.14), rnd(1150, 1650), rnd(-220, 220))));
    flies.forEach((f) => { f.el.firstChild.style.setProperty("--beat", rnd(0.13, 0.2).toFixed(3) + "s"); f.el.firstChild.style.animationDelay = -rnd(0, 0.4).toFixed(2) + "s"; });
    const sparks = $$(".bf-spark", layer).map((el, i) => Object.assign({ el, s0: rnd(0.5, 1), s1: rnd(0.2, 0.6), delay: rnd(60, 700), dur: rnd(1200, 1900), spark: true },
      path((i / ns) * Math.PI * 2 + rnd(-0.2, 0.2), rnd(380, 900), rnd(-120, 120))));
    const all = flies.concat(sparks);
    const draw = (t) => { // t: ms since the burst; returns whether anything is still flying
      let alive = false;
      all.forEach((f) => {
        const k = Math.min(1, Math.max(0, (t - f.delay) / f.dur));
        const e = f.spark ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k) * 0.45 + k * k * 0.55; // logos speed up as they leave; sparkles drift and slow
        if (k < 1) alive = true;
        let x = 2 * (1 - e) * e * f.cx + e * e * f.x1, y = 2 * (1 - e) * e * f.cy + e * e * f.y1;
        const s = f.s0 + (f.s1 - f.s0) * e;
        if (f.spark) {
          f.el.style.transform = "translate(" + (ox + x).toFixed(1) + "px," + (oy + y).toFixed(1) + "px) scale(" + s.toFixed(2) + ")";
          f.el.style.opacity = t < f.delay ? 0 : (1 - k) * (0.55 + 0.45 * Math.sin(t / 60 + f.x1));
          return;
        }
        const dx = 2 * (1 - e) * f.cx + 2 * e * (f.x1 - f.cx), dy = 2 * (1 - e) * f.cy + 2 * e * (f.y1 - f.cy), len = Math.hypot(dx, dy) || 1;
        const w = Math.sin(t / 90 + f.ph) * f.wob; x += (-dy / len) * w; y += (dx / len) * w; // flutter: a little side to side across the path
        const rot = (dx / len) * 26 + Math.sin(t / 150 + f.ph) * 7; // lean into the flight, a little sway
        f.el.style.transform = "translate(" + (ox + x).toFixed(1) + "px," + (oy + y).toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg) scale(" + s.toFixed(2) + ")";
        f.el.style.opacity = t < f.delay ? 0 : k < 0.06 ? k / 0.06 : k > 0.8 ? (1 - k) / 0.2 : 1;
      });
      return alive;
    };
    const swapAt = OPEN.swap * 1000;
    const showHome = () => { go(next, true); stage.appendChild(layer); layer.classList.add("is-open"); }; // Home appears behind the flight
    if (frame) { // a storyboard frame: Home behind if it's time, then everything frozen at this moment
      const t = at * 1000;
      if (t >= swapAt) { showHome(); $(".bfly-veil", layer).style.cssText = "transition:none;opacity:" + Math.max(0, 1 - (t - swapAt) / 900); }
      freezeAnims(layer, at); draw(t);
      $$(".lb-flap", layer).forEach((el) => el.getAnimations().forEach((a) => (a.currentTime = rnd(0, 60)))); // wings caught mostly open, each a little different
      return;
    }
    const t0 = performance.now();
    let swapped = false;
    const tick = (now) => {
      const t = now - t0;
      if (!swapped && !layer.isConnected) return; // a key skipped the opening
      if (!swapped && t > swapAt) { swapped = true; showHome(); }
      if (draw(t) && layer.isConnected) requestAnimationFrame(tick); else layer.remove();
    };
    requestAnimationFrame(tick);
  }

  // The softer ending (client, 8 Dec), to compare with the burst: no flash, no swell, no shower of sparkles. The logo fades
  // gently while small TeaTime logos lift off it one after another (over about 1.2 s), beating their wings slowly, and drift
  // up and away on wandering paths, each bobbing and swaying like a real butterfly; a few soft sparkles linger behind them.
  // Home fades in behind them (more slowly than after the burst); the last one leaves at about 4 s after it starts.
  // at: seconds since it started, for a storyboard frame (draw once, no animation)
  const FLUTTER = { flies: 14, sparks: 10, swap: 0.9 };
  function flutterFlight(next, at) {
    const frame = at != null, rnd0 = seeded(11), rnd = (a, b) => a + rnd0() * (b - a);
    const brand = $(".op-brand", stage), img = brand && $(".op-logo", brand);
    const sr = stage.getBoundingClientRect(), sc = sr.width / 1920 || 1;
    const ir = img ? img.getBoundingClientRect() : null;
    const ox = ir ? (ir.left + ir.width / 2 - sr.left) / sc : 960, oy = ir ? (ir.top + ir.height / 2 - sr.top) / sc : 540;
    if (brand) { // the logo and the name fade together where they are (the opening's own animations keep them in place)
      brand.classList.add("is-flutter");
      if (frame) brand.getAnimations().forEach((a) => { a.pause(); a.currentTime = at * 1000; });
    }
    const layer = document.createElement("div");
    layer.className = "bfly is-soft";
    const logo = '<img src="' + A("logo-emblem.svg") + '" alt="">';
    layer.innerHTML = '<div class="bfly-veil">' + glows + "</div>" +
      Array.from({ length: FLUTTER.sparks }, () => '<i class="bf-spark"></i>').join("") +
      Array.from({ length: FLUTTER.flies }, () => '<div class="lb"><div class="lb-flap">' + logo + "</div></div>").join("");
    stage.appendChild(layer);
    const n = FLUTTER.flies;
    // Mostly up and out (the way butterflies leave a flower), a few out to the sides; never straight down
    const flies = $$(".lb", layer).map((el, i) => {
      const ang = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * Math.PI * 1.35 + rnd(-0.12, 0.12), dist = rnd(1250, 1600);
      return { el, ang, x1: Math.cos(ang) * dist, y1: Math.sin(ang) * dist * 0.75 - 120, sx: rnd(-40, 40), sy: rnd(-30, 30),
        s0: rnd(0.32, 0.42), s1: rnd(0.75, 1.2), delay: rnd(0, 1200), dur: rnd(2400, 3100),
        wob: rnd(28, 55), bob: rnd(14, 26), fw: rnd(240, 330), ph: rnd(0, 6.28) };
    });
    flies.sort((a, b) => a.delay - b.delay);
    flies.forEach((f) => { f.el.firstChild.style.setProperty("--beat", rnd(0.26, 0.36).toFixed(3) + "s"); f.el.firstChild.style.animationDelay = -rnd(0, 0.6).toFixed(2) + "s"; });
    // The veil (the dark behind the opening) comes up slowly over the logo instead of covering it at once, then clears onto Home
    const veil = $(".bfly-veil", layer), swapAt = FLUTTER.swap * 1000;
    const sparks = $$(".bf-spark", layer).map((el) => ({ el, x1: rnd(-260, 260), y1: rnd(-320, -60), s0: rnd(0.4, 0.8), delay: rnd(200, 1400), dur: rnd(1800, 2600) }));
    const draw = (t) => {
      let alive = false;
      veil.style.opacity = t < swapAt ? Math.min(1, t / swapAt) : Math.max(0, 1 - (t - swapAt) / 1800);
      flies.forEach((f) => {
        const k = Math.min(1, Math.max(0, (t - f.delay) / f.dur));
        if (k < 1) alive = true;
        const e = k * k * (3 - 2 * k) * 0.35 + k * k * 0.65; // lifts off slowly, then drifts away a little faster
        // a soft curve out from the logo, wandering across it (side to side) and bobbing (up and down) as the wings beat
        const tt = Math.max(0, t - f.delay);
        let x = f.sx * (1 - e) + f.x1 * e + Math.sin(tt / f.fw + f.ph) * f.wob * Math.min(1, k * 4);
        let y = f.sy * (1 - e) + f.y1 * e + Math.sin(tt / (f.fw * 0.55) + f.ph * 2) * f.bob * Math.min(1, k * 4);
        const s = f.s0 + (f.s1 - f.s0) * Math.min(1, k * 1.4);
        const rot = Math.cos(f.ang) * 14 + Math.sin(tt / f.fw + f.ph) * 10; // lean the way it goes, sway with the wander
        f.el.style.transform = "translate(" + (ox + x).toFixed(1) + "px," + (oy + y).toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg) scale(" + s.toFixed(2) + ")";
        f.el.style.opacity = t < f.delay ? 0 : k < 0.12 ? k / 0.12 : k > 0.72 ? (1 - k) / 0.28 : 1;
      });
      sparks.forEach((p) => {
        const k = Math.min(1, Math.max(0, (t - p.delay) / p.dur));
        if (k < 1) alive = true;
        const e = 1 - (1 - k) * (1 - k);
        p.el.style.transform = "translate(" + (ox + p.x1 * e).toFixed(1) + "px," + (oy + p.y1 * e).toFixed(1) + "px) scale(" + (p.s0 * (1 - k * 0.5)).toFixed(2) + ")";
        p.el.style.opacity = t < p.delay ? 0 : Math.sin(k * Math.PI) * 0.7;
      });
      return alive;
    };
    const showHome = () => { go(next, true); stage.appendChild(layer); };
    if (frame) {
      const t = at * 1000;
      if (t >= swapAt) showHome();
      freezeAnims(layer, at); draw(t);
      return;
    }
    const t0 = performance.now();
    let swapped = false;
    const tick = (now) => {
      const t = now - t0;
      if (!swapped && !layer.isConnected) return; // a key skipped the opening
      if (!swapped && t > swapAt) { swapped = true; showHome(); }
      if (draw(t) && layer.isConnected) requestAnimationFrame(tick); else layer.remove();
    };
    requestAnimationFrame(tick);
  }

  // First screen when this TV isn't connected (words from the client, 8 Dec: "Put your family on this TV.", "family" in pink). Scanning with any phone camera opens TeaTime (or the app store), signs in,
  // and goes to "Name your family" (or picks the family) — then this TV is connected. Nothing to type on the TV.
  S.connect = {
    html: () =>
      '<div class="scr">' + glows + topbarCompact +
      '<div class="qr-card connect-qr"><img src="' + A("qr-card.svg") + '" alt="QR code to connect this TV"></div>' +
      '<div class="setup-copy" style="width:1000px;gap:56px;top:0;height:1080px">' + // 9 Dec (May): centred on the whole screen, not the space under the top bar
      '<div><div class="t-hero" style="width:860px">Put your <span class="pink">family</span><br>on this TV.</div>' +
      '<p class="t-body muted" style="width:860px;font-size:36px;line-height:48px;margin:28px 0 0">Scan the code with your phone camera. Photos and videos from everyone will arrive here.</p></div>' +
      '<div><span class="btn btn-next" data-f data-act="code" id="first">Enter a Code from Family' + chevR + "</span></div></div></div>",
    act(a) { if (a === "code") go("code"); },
    key(k) { return k === "back"; }, // first screen: Back does nothing
  };

  // "Enter a Code from Family" (was "Got a code from family?" until 8 Dec): when the family isn't in front of this TV, the phone sends a set-up message with a 4-digit
  // PIN for the TV (Figma flow B5 → B6). Typing it here connects this TV to that family. The 4th digit checks it — no Submit to find.
  const CODE_OK = "2580", CODE_LEN = 4;
  S.code = {
    digits: "",
    html() {
      const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"];
      return '<div class="scr">' + glows +
        '<div class="photo-wash" style="left:600px;width:1320px;background-image:url(' + A("photo-birthday.jpg") + ');background-size:auto 100%;background-position:-49px 0"></div>' +
        // The fade starts 40px before the photo, solid, so the photo's left edge never shows as a hairline when the screen is scaled
        '<div class="abs" style="left:560px;top:0;width:1360px;height:1080px;background:linear-gradient(90deg,#1a1226 0%,#1a1226 4%,rgba(26,18,38,.95) 24%,rgba(26,18,38,.35) 56%,rgba(26,18,38,0) 100%)"></div>' +
        '<div class="wash-bottom"></div>' + topbarCompact +
        '<div class="setup-copy" style="width:1920px;gap:56px;padding-bottom:60px"><div style="display:flex;flex-direction:column;gap:40px">' +
        '<div><div class="t-title">Enter the code from your family</div><p class="t-body muted" style="width:900px;margin:24px 0 0;line-height:44px">It’s in the set-up message your family sent from the TeaTime app. At a care home, staff can help type it in.</p></div>' +
        '<div style="display:flex;flex-direction:column;gap:16px"><div class="pin-boxes" id="boxes"></div><div class="pin-msg" id="pinmsg"></div>' +
        '<div class="keypad">' + keys.map((k) => '<div class="key" data-f data-act="key" data-k="' + k + '"' + (k === "5" ? ' id="first"' : "") + ">" + k + "</div>").join("") + "</div></div></div>" +
        '<div class="btn-row"><span class="btn" data-f data-act="back">' + chev + "Back to the QR Code</span></div></div></div>";
    },
    mount() { this.digits = ""; this.error = false; this.paint(); },
    paint(msg, isErr) {
      const b = $("#boxes", stage); if (!b) return;
      let h = "";
      for (let i = 0; i < CODE_LEN; i++) {
        const d = this.digits[i];
        h += '<div class="pin-box' + (i === this.digits.length && !this.error ? " is-next" : "") + '">' + (d ? d : '<span class="dot"></span>') + "</div>";
      }
      b.innerHTML = h;
      b.classList.toggle("is-error", !!isErr);
      const m = $("#pinmsg", stage); m.textContent = msg || ""; m.classList.toggle("is-error", !!isErr);
    },
    type(k) {
      if (k === "⌫") { this.digits = this.digits.slice(0, -1); this.error = false; this.paint(); return; }
      if (k === "✓") return this.submit();
      if (this.error) { this.digits = ""; this.error = false; }
      if (this.digits.length < CODE_LEN) this.digits += k;
      this.paint();
      if (this.digits.length === CODE_LEN) { clearTimeout(this.chk); this.chk = setTimeout(() => this.submit(), 350); } // a beat to see the 4th digit land
    },
    submit() {
      if (this.digits.length < CODE_LEN) return this.paint("Enter all 4 digits", false);
      if (this.digits === CODE_OK) { connect("Connected to The Johnsons", "code"); return; }
      this.error = true;
      this.paint("That code didn’t work. Check the message, or ask your family to send a new one.", true);
    },
    unmount() { clearTimeout(this.chk); },
    act(a, el) {
      if (a === "key") this.type(el.dataset.k);
      else if (a === "back") go("connect");
    },
    key(k) {
      if (/^\d$/.test(k)) { const el = $('[data-k="' + k + '"]', stage); setFocus(el); press(el); return true; }
      if (k === "delete") { if (this.digits.length) { this.type("⌫"); return true; } go("connect"); return true; }
      if (k === "back") { go("connect"); return true; }
    },
  };

  /* ================= Rails (immersive list) — shared by Home, Memories and the opened 100-photo moment ================= */
  // Card sizes [w, h, focused w, focused h]
  const SIZE = { moment: [330, 440, 356, 475], memory: [560, 315, 600, 338], story: [560, 315, 600, 338], person: [240, 300, 240, 300], photo: [352, 198, 380, 214] };
  const LSTATE = {};
  const lstate = (key) => (LSTATE[key] = LSTATE[key] || { row: 0, cols: {}, offs: {}, onChip: false, focusId: null });

  const kindChip = (m) => '<span class="kind kind-' + m.kind + '">' + m.label + "</span>";
  function cardHtml(it, r, c) {
    const at = ' data-f data-act="open" data-r="' + r + '" data-c="' + c + '" data-key="' + it.key + '"';
    if (it.t === "moment") {
      const m = MOMENTS[it.id], video = m.items[0].type === "video";
      return '<div class="card"' + at + ' style="background-image:url(' + thumbOf(m) + ')"><div class="scrim"></div>' +
        (m.isNew ? '<div class="pill-new">New</div>' : "") + (m.bulk ? '<div class="pill-count">' + m.items.length + " photos</div>" : "") +
        (video ? '<div class="badge-video"><img src="' + A("icon-play.svg") + '" alt=""></div>' : "") +
        '<div class="cap"><b>' + PEOPLE[m.by].name + "</b><span>" + (m.bulk ? m.range : m.date) + "</span></div></div>";
    }
    if (it.t === "memory") {
      const m = MEM[it.id], land = FLAGS_ON && it.land && countryOf(m.place) ? placeHtml(m.place) : "";
      return '<div class="mcard"' + at + ' style="background-image:url(' + phSrc(m.photos[0]) + ')"><div class="scrim"></div>' +
        '<div class="mtags">' + kindChip(m) + (m.isNew ? '<span class="pill-new static">New</span>' : "") + "</div>" +
        '<div class="badge-video"><img src="' + A("icon-play.svg") + '" alt=""></div>' +
        '<div class="cap"><b>' + m.title + "</b><span>" + (land ? [land, whenOf(m)].filter(Boolean) : memSub(m).slice(0, 2)).join(" · ") + "</span></div></div>";
    }
    if (it.t === "person") {
      const m = MEM[it.id];
      return '<div class="pcard"' + at + '><div class="face" style="' + faceStyle(m.person) + '"></div><b>' + m.title + "</b><span>" + m.photos.length + " photos</span></div>";
    }
    if (it.t === "story") { // a timeline story in a rail (Show chips on the Timeline Home)
      const s = TLmap[it.id], from = storyFrom(s), land = FLAGS_ON && it.land && countryOf(s.place) ? placeHtml(s.place) : "";
      return '<div class="mcard"' + at + ' style="background-image:url(' + storyCover(s) + ')"><div class="scrim"></div>' +
        '<div class="mtags">' + (from.length > 1 ? '<span class="kind tl-shared">Shared</span>' : '<span class="kind kind-door">Story</span>') + (storyNewFrom(s) ? '<span class="pill-new static">New</span>' : "") + "</div>" +
        '<div class="badge-video"><img src="' + A("icon-play.svg") + '" alt=""></div>' +
        '<div class="cap"><b>' + storyTitle(s) + "</b><span>" + (land ? land + " · " + MONTHS[+s.m.slice(5) - 1] + " " + s.m.slice(0, 4) : (s.title ? storyDate(s, s.m < THIS_MONTH.slice(0, 4)) + " · " : "") + countLabel({ items: storyItems(s) })) + "</span></div></div>";
    }
    if (it.t === "photo") {
      const ph = MOMENTS["m-bulk"].items[it.idx];
      return '<div class="phcard"' + at + ' style="background-image:url(' + ph.src + ')"></div>';
    }
    return "";
  }

  // What the hero (top-left copy + full background) shows for the focused item.
  // Four lines, each with one job (big to small): eyebrow (status · kind, small text, no pills) → title → one line of facts → the caption or a short description.
  // Nothing is said twice (e.g. "from Sarah and Ed" lives only in the facts line).
  const NEWTAG = (t) => '<b class="new">' + t + "</b>";
  const eyebrow = (...parts) => parts.filter(Boolean).join('<span class="dot">·</span>');
  function heroFor(it) {
    if (it.t === "moment" && MOMENTS[it.id].fam === "community") {
      const m = MOMENTS[it.id];
      return { bg: [thumbOf(m)], portrait: m.items[0].o === "p", eyebrow: eyebrow(m.isNew ? NEWTAG("New") : "", "Care community"),
        who: '<img src="' + A("avatar-community.svg") + '" alt=""><span class="hero-title">' + TV.community + "</span>",
        meta: PEOPLE[m.by].name + DOT + countLabel(m) + DOT + m.date, quote: "“" + m.caption + "”", caption: true, dots: Math.min(5, m.items.length) };
    }
    if (it.t === "moment") {
      const m = MOMENTS[it.id], who = PEOPLE[m.by];
      return { bg: [m.items[0].type === "video" ? thumbOf(m) : m.items[0].src], portrait: m.items[0].o === "p",
        eyebrow: m.isNew ? NEWTAG(m.bulk ? "New · big upload" : "New") : "",
        who: '<img src="' + who.avatar + '" alt=""><span class="hero-title">' + who.name + "</span>",
        meta: FAMILY_OF(m) + DOT + (m.bulk ? m.items.length + " photos" + DOT + m.range : countLabel(m) + DOT + m.date), quote: "“" + m.caption + "”", caption: true, dots: Math.min(5, m.items.length) };
    }
    if (it.t === "memory" || it.t === "featured") {
      const m = MEM[it.id];
      return { bg: m.photos.map(phSrc), portrait: PH[m.photos[0]].o === "p", preview: true,
        eyebrow: eyebrow(m.isNew ? NEWTAG("New memory") : it.t === "featured" ? "A memory for you" : "", m.label),
        who: '<span class="hero-title">' + m.title + "</span>",
        meta: [whenOf(m), m.photos.length + " photos", m.from.length ? "from " + names(m.from) : ""].filter(Boolean).join(DOT),
        quote: m.kind === "person" ? "Every photo with " + (PEOPLE[m.person].you ? "you" : PEOPLE[m.person].name) + ", from everyone in the family." : m.chapters ? "Told month by month." : "" };
    }
    if (it.t === "person") {
      const m = MEM[it.id], p = PEOPLE[m.person];
      return { bg: m.photos.map(phSrc), preview: true, eyebrow: "Person",
        who: '<span class="face sm" style="' + faceStyle(m.person) + '"></span><span class="hero-title">' + m.title + "</span>",
        meta: m.photos.length + " photos" + DOT + m.when, quote: "Every photo with " + (p.you ? "you" : p.name) + ", from everyone in the family." };
    }
    if (it.t === "photo" || it.t === "bulkhead") {
      const m = MOMENTS["m-bulk"], ph = m.items[it.idx || 0];
      return { bg: [ph.src], portrait: ph.o === "p", eyebrow: it.t === "photo" ? "Photo " + (it.idx + 1) + " of " + m.items.length : "",
        who: '<img src="' + PEOPLE.sarah.avatar + '" alt=""><span class="hero-title">Sarah</span>',
        meta: FAMILY_OF(m) + DOT + (it.t === "photo" ? ph.date : m.items.length + " photos" + DOT + m.range), quote: "“" + m.caption + "”", caption: true };
    }
    return { bg: [], who: "", meta: "", quote: "" };
  }

  // A rail screen. cfg.rows() → [{title, type, items}] ; a row with type "buttons" lives in the hero (D's featured memory, the moment's Play all).
  function railScreen(key, cfg) {
    return {
      sname: key,
      html(arg) {
        this.arg = arg;
        this.rows = cfg.rows(arg).filter((r) => r.items.length);
        const st = lstate(key);
        const hasBtns = this.rows[0] && this.rows[0].type === "buttons";
        this.base = cfg.base || (hasBtns ? 650 : 562);
        let rowsHtml = "", btnHtml = "";
        this.rows.forEach((r, ri) => {
          const custom = cfg.rowHtml && cfg.rowHtml(r, ri);
          if (custom != null) { rowsHtml += custom; return; }
          if (r.type === "buttons") { btnHtml = '<div class="hero-btns" id="heroBtns">' + r.items.map((it, ci) => '<span class="btn' + (ci === 0 ? " primary" : "") + '" data-f data-act="open" data-r="' + ri + '" data-c="' + ci + '" data-key="' + it.key + '">' + (ci === 0 ? playIc : "") + it.label + "</span>").join("") + "</div>"; return; }
          const t = r.items[0].t, sz = SIZE[t] || SIZE.moment;
          rowsHtml += '<section class="row row-' + t + '" data-row="' + ri + '"><h2>' + r.title + (r.hint ? '<span class="row-hint">' + r.hint + "</span>" : "") + '</h2><div class="tiles" style="height:' + sz[3] + 'px">' + r.items.map((it, ci) => cardHtml(it, ri, ci)).join("") + "</div></section>";
        });
        if (st.row >= this.rows.length) st.row = 0;
        return '<div class="scr home rails' + (cfg.tl ? " tlhome" : "") + '"><div class="hero-layer" id="heroA"></div><div class="hero-layer" id="heroB" style="opacity:0"></div>' +
          '<div class="fade-left"></div><div class="fade-bottom"></div><div class="fade-top"></div>' + topbar(true, true) +
          (cfg.crumb ? '<div class="crumb">' + cfg.crumb + "</div>" : "") +
          '<div class="home-hero' + (hasBtns ? " with-btns" : "") + '"><div class="hero-copy" id="heroCopy"></div><div class="dots" id="heroDots"></div></div>' + btnHtml +
          '<div class="rows" id="rows" style="top:' + this.base + 'px">' + rowsHtml + "</div>" +
          // Row map: shows where you are in the list; click a dot to jump there.
          (this.rows.length > 2 ? '<div class="row-map" id="rowMap">' + this.rows.map((r, ri) => (r.map === false ? "" : '<i data-jump="' + ri + '"><b>' + (r.type === "buttons" ? r.items[0].label : r.title) + "</b></i>")).join("") + "</div>" : "") +
          "</div>";
      },
      mount() {
        const st = lstate(key);
        this.heroFront = "heroA"; this.lastHero = null;
        if (cfg.land && !st.landed) { st.landed = true; cfg.land(this, st); } // first visit: where focus starts (Timeline: the newest story)
        if (st.focusId) { // come back to the card that was playing: same row if it's there, otherwise the first row that has it
          let hit = null;
          this.rows.forEach((r, ri) => r.items.forEach((it, ci) => { if (it.key === st.focusId && (!hit || (ri === st.row && hit[0] !== st.row))) hit = [ri, ci]; }));
          if (hit) { st.row = hit[0]; st.cols[hit[0]] = hit[1]; st.onChip = false; }
          st.focusId = null;
        }
        const el = this.el(st.row, st.cols[st.row] || 0) || this.el(0, 0);
        setFocus(st.onChip ? $("#chip", stage) : el);
        if (st.onChip) this.hero(this.item(st.row, st.cols[st.row] || 0));
        this.layout(true);
        if (cfg.onMount) cfg.onMount(this);
      },
      unmount() { clearInterval(this.pv); clearTimeout(this.pvT); this.stopStoryHero(); if (cfg.onUnmount) cfg.onUnmount(this); },
      item(r, c) { return this.rows[r] && this.rows[r].items[c]; },
      el(r, c) { return $('[data-r="' + r + '"][data-c="' + c + '"]', stage); },
      onFocus(el) {
        const st = lstate(key);
        st.onChip = el.id === "chip";
        if (!el.classList.contains("top-tab")) st.onTabs = false;
        fyOnFocus(el);
        if (el.classList.contains("fy-bub")) { st.onChip = false; this.hero({ t: "story", id: el.dataset.id }); }
        if (el.dataset.r != null) { st.row = +el.dataset.r; st.cols[st.row] = +el.dataset.c; this.layout(); this.hero(this.rows[st.row].type === "buttons" ? cfg.featured(this.arg) : this.item(st.row, st.cols[st.row])); }
      },
      layout(instant) {
        const st = lstate(key);
        const rowsEl = $("#rows", stage), btns = $("#heroBtns", stage);
        const onBtns = this.rows[st.row] && this.rows[st.row].type === "buttons" && !st.onChip;
        if (btns) btns.classList.toggle("is-away", !onBtns && !st.onChip);
        let y = 0;
        // Rows up to cfg.pin stay in their landing place (Timeline: the bar and the timeline under the hero); below that, the focused row slides up to y 562.
        const pin = typeof cfg.pin === "function" ? cfg.pin(this) : cfg.pin, pinned = pin != null && pin >= 0 && st.row <= pin;
        $$(".row", stage).forEach((r) => {
          const ri = +r.dataset.row;
          r.classList.toggle("is-past", ri < st.row && !pinned && !st.onChip);
          if (ri === st.row) y = this.base - 562 + r.offsetTop;
        });
        if (instant) rowsEl.style.transition = "none";
        rowsEl.style.transform = "translateY(" + (onBtns || st.onChip || pinned ? 0 : -y) + "px)";
        $$(".row", stage).forEach((r) => {
          const ri = +r.dataset.row, items = this.rows[ri].items, t = items[0].t, sz = SIZE[t] || SIZE.moment;
          const tiles = $(".tiles", r);
          if (!tiles) return; // bars and chips don't scroll sideways
          const c = st.cols[ri] || 0, cel = this.rows[ri].type === "timeline" && this.el(ri, c);
          // The timeline's cards sit in month groups of different widths, so measure the card instead of counting.
          // Keep about a card's width of the line visible either side, so the month before/after is always in view.
          const left = cel ? cel.closest(".tl-story").offsetLeft - 300 : c * (sz[0] + 24);
          const w = cel ? cel.offsetWidth + 600 : ri === st.row && !st.onChip ? sz[2] : sz[0];
          let off = st.offs[ri] || 0;
          if (left - off < 0) off = left;
          if (left + w - off > 1760) off = left + w - 1760;
          if (cel) off = Math.max(0, Math.min(off, tlWidth(tiles) - 1760));
          if (cel && cfg.tlOffset) { const o2 = cfg.tlOffset(tiles, cel); if (o2 != null) off = o2; } // Playhead: the focused story sits in the middle
          st.offs[ri] = off;
          if (instant) tiles.style.transition = "none";
          tiles.style.transform = "translateX(" + -off + "px)";
        });
        if (instant) requestAnimationFrame(() => { rowsEl.style.transition = ""; $$(".tiles", stage).forEach((t) => (t.style.transition = "")); });
        $$("#rowMap i", stage).forEach((d) => d.classList.toggle("on", !st.onChip && +d.dataset.jump === st.row));
        if (cfg.afterLayout) cfg.afterLayout(this, st);
      },
      refresh() { // redraw the rows this screen draws itself (Timeline: the bar, the line, the chips) in place, keeping focus and position
        const st = lstate(key), fk = focused && focused.dataset.key, rowsEl = $("#rows", stage);
        cfg.rows(this.arg).filter((r) => r.items.length).forEach((r, ri) => {
          const old = this.rows[ri]; if (!old || old.type !== r.type || !cfg.rowHtml) return;
          const html = cfg.rowHtml(r, ri), sec = $('.row[data-row="' + ri + '"]', rowsEl); if (html == null || !sec) return;
          const was = new Set(old.items.map((it) => it.key)), keep = (old.items[st.cols[ri] || 0] || {}).key, i = r.items.findIndex((it) => it.key === keep);
          this.rows[ri] = r; st.cols[ri] = i >= 0 ? i : Math.min(st.cols[ri] || 0, r.items.length - 1);
          sec.outerHTML = html;
          $$('.row[data-row="' + ri + '"] [data-key]', rowsEl).forEach((el) => { if (!was.has(el.dataset.key)) (el.closest(".tl-story") || el).classList.add("is-arriving"); }); // a story that just arrived fades in
        });
        const el = fk && $('[data-key="' + fk + '"]', stage);
        if (el) { focused = null; setFocus(el); }
        this.layout(true);
      },
      jump(ri) { const st = lstate(key); const el = this.el(ri, Math.min(st.cols[ri] || 0, this.rows[ri].items.length - 1)); if (el) setFocus(el); },
      hero(it) {
        if (!it) return;
        if (it.t === "chip" || it.t === "tlbtn") { // bars and chips keep the story that's playing behind them (or start the timeline's one)
          if (this.lastHero || !cfg.idleHero) return;
          it = cfg.idleHero(this); if (!it) return;
        }
        const k = it.t + ":" + (it.id || it.idx || it.key);
        if (k === this.lastHero) return;
        this.lastHero = k;
        clearInterval(this.pv); clearTimeout(this.pvT); this.stopStoryHero();
        if (it.t === "story" || it.t === "year") return this.storyHero(it);
        const h = heroFor(it);
        this.bg(h.bg[0], h.portrait);
        // Memories preview themselves: after a moment the background starts stepping through their photos.
        if (h.preview && h.bg.length > 1) {
          let i = 0;
          this.pvT = setTimeout(() => { this.pv = setInterval(() => { i = (i + 1) % h.bg.length; this.bg(h.bg[i], false, true); }, 3200); }, 1400);
        }
        const copy = $("#heroCopy", stage);
        const fill = () => {
          copy.innerHTML = (h.eyebrow ? '<div class="eyebrow">' + h.eyebrow + "</div>" : "") + '<div class="who">' + h.who + "</div>" + '<div class="hero-meta sep">' + h.meta + "</div>" +
            (h.quote ? '<div class="hero-quote' + (h.caption ? " is-caption" : "") + '">' + h.quote + "</div>" : "");
          copy.classList.remove("is-swapping", "tl-copy");
        };
        if (copy.innerHTML) { copy.classList.add("is-swapping"); clearTimeout(this.swapT); this.swapT = setTimeout(fill, 160); } else fill();
        const dots = $("#heroDots", stage), n = h.dots || 0;
        dots.style.visibility = n > 1 ? "visible" : "hidden";
        dots.innerHTML = Array.from({ length: n }, (_, i) => "<i" + (i === 0 ? ' class="on"' : "") + "></i>").join("");
      },
      bg(src, portrait, kb) {
        const back = this.heroFront === "heroA" ? "heroB" : "heroA";
        const b = $("#" + back, stage), f = $("#" + this.heroFront, stage);
        if (!b) return;
        clearTimeout(this.txT); txClear(b); txClear(f); b.style.transition = f.style.transition = ""; b.style.zIndex = f.style.zIndex = "";
        b.innerHTML = "";
        b.style.backgroundImage = "url(" + src + ")";
        b.classList.toggle("is-portrait", !!portrait);
        b.classList.toggle("kb", !!kb);
        b.style.opacity = 1; f.style.opacity = 0; this.heroFront = back;
      },
      /* ----- Story hero (Timeline Home): the focused story plays itself behind the text ----- */
      // A page = one photo/video, or 2–3 photos side by side (Ed's p13). The change uses the chosen Photo transition;
      // dir: which way the timeline moved (Push comes in from that side).
      layerHtml(html, dir, name) {
        const back = this.heroFront === "heroA" ? "heroB" : "heroA";
        const b = $("#" + back, stage), f = $("#" + this.heroFront, stage);
        if (!b) return null;
        $$("video", f).forEach((v) => v.pause());
        clearTimeout(this.txT); txClear(b); txClear(f);
        b.style.backgroundImage = "none"; b.classList.remove("is-portrait", "kb");
        b.innerHTML = html;
        // New layer on top, at full opacity, running the transition; the old one stays underneath (or moves away) until it's done
        b.style.transition = f.style.transition = "none"; b.style.zIndex = 1; f.style.zIndex = 0; b.style.opacity = 1;
        const hadOld = f.style.opacity !== "0" && (f.innerHTML || (f.style.backgroundImage && f.style.backgroundImage !== "none"));
        name = name || "fade";
        if (hadOld) { txRun(b, f, dir || 1, name); this.txT = setTimeout(() => { f.style.opacity = 0; txClear(f); }, txMs(name)); }
        else f.style.opacity = 0;
        this.heroFront = back;
        return b;
      },
      stopStoryHero() {
        clearTimeout(this.shT); clearTimeout(this.shPage); clearTimeout(this.twT);
        $$(".hero-layer video", stage).forEach((v) => v.pause());
        const cap = $("#heroCopy .tw", stage); if (cap) clearInterval(cap._tw);
      },
      storyHero(it) {
        const yr = it.t === "year", s = yr ? null : TLmap[it.id];
        const list = yr ? tlStories().filter((x) => x.m.startsWith(it.y)) : null;
        let pages = yr ? list.slice().reverse().map((x) => ({ items: [{ type: "photo", src: storyCover(x), o: "l" }] })) : pagesOf(storyItems(s));
        // Which way did we move along the timeline? New story slides in from that side.
        const order = tlStories().map((x) => x.id), idx = yr ? +it.y : order.indexOf(it.id);
        const dir = this.lastStoryIdx == null || this.lastStoryKind !== it.t ? 0 : Math.sign(idx - this.lastStoryIdx);
        this.lastStoryIdx = idx; this.lastStoryKind = it.t;
        let i = 0, prevPg = null;
        const show = (first) => {
          if (!yr) { pages = pagesOf(storyItems(s)); i = i % pages.length; }
          const pg = pages[i]; if (!pg) return;
          const name = first ? txForStory() : txForPage(prevPg, pg);
          prevPg = pg;
          const layer = this.layerHtml(pageHtml(pg, { hero: true, alt: i % 2 }), first ? dir : 0, name);
          const v = layer && $("video", layer);
          const next = () => { if (pages.length < 2 && !v) return; i = (i + 1) % pages.length; show(false); };
          if (v) {
            v.loop = pages.length < 2;
            v.addEventListener("ended", () => { if (this.heroFront && layer.isConnected) next(); });
            const p = v.play(); if (p && p.catch) p.catch(() => {});
          } else if (pages.length > 1) this.shPage = setTimeout(next, pg.items.length > 1 ? 6500 : 5200);
        };
        // Wait for the focus to settle (holding Right skims stories without flashing every one)
        clearTimeout(this.shT); this.shT = setTimeout(() => show(true), 140);
        const copy = $("#heroCopy", stage);
        const fill = () => {
          copy.classList.add("tl-copy");
          copy.innerHTML = (cfg.copyTop ? cfg.copyTop() : "") + ((!yr && cfg.greetCopy && cfg.greetCopy(it)) || (yr ? yearCopy(it.y, list) : storyCopy(s)));
          copy.classList.remove("is-swapping");
          const cap = $(".tw", copy);
          if (cap) this.twT = setTimeout(() => typeInto(cap, cap.dataset.text, 34), 750); // after the title and the quiet line have come in
        };
        if (copy.innerHTML) { copy.classList.add("is-swapping"); clearTimeout(this.swapT); this.swapT = setTimeout(fill, 160); } else fill();
        const dots = $("#heroDots", stage); if (dots) dots.style.visibility = "hidden";
      },
      act(a, el) {
        if (a === "thistv") return go("thistv");
        if (cfg.actHook && cfg.actHook(a, el, this)) return;
        const it = this.item(+el.dataset.r, +el.dataset.c);
        if (it) activate(it, this, +el.dataset.r);
      },
      key(k) {
        const st = lstate(key);
        if (cfg.keyHook && cfg.keyHook(k, this, st)) return true; // a screen can take keys first
        if (cfg.home) {
          if (toastState.countdown && ["up", "down", "left", "right"].includes(k)) cancelArrival();
          if (k === "ok" && toastState.countdown) { playArrival(); return true; }
          if (k === "back" && $(".toast", stage)) { cancelArrival(); return true; }
        }
        if (k === "back") { if (cfg.back) go(cfg.back); return true; }
        if (st.onChip) {
          if (k === "down") { setFocus(this.el(st.row, st.cols[st.row] || 0)); this.layout(); return true; }
          if (k !== "ok") return true;
          return;
        }
        const r = st.row, c = st.cols[r] || 0;
        if (k === "left" || k === "right") { const el = this.el(r, c + (k === "left" ? -1 : 1)); if (el) setFocus(el); return true; }
        if (k === "up") { if (r === 0) { setFocus($("#chip", stage)); this.layout(); } else setFocus(this.el(r - 1, Math.min(st.cols[r - 1] || 0, this.rows[r - 1].items.length - 1))); return true; }
        if (k === "down") { if (r < this.rows.length - 1) setFocus(this.el(r + 1, st.cols[r + 1] || 0)); return true; }
      },
    };
  }

  // What OK does on each kind of card.
  function activate(it, scr, r) {
    const st = lstate(scr.sname);
    const back = scr.sname === "moment" ? "moment/" + scr.arg : scr.sname;
    // Timeline Home
    const redraw = (focusKey) => { if (focused) focused.classList.remove("is-focus"); focused = null; st.focusId = focusKey; rerender(); };
    if (it.t === "story") return playStory(it.id, { route: back, key: scr.sname });
    if (it.t === "year") { TLV.view = "months"; const ys = tlStories().filter((s) => s.m.startsWith(it.y)); return redraw("st:" + ys[ys.length - 1].id); } // a year opens on its newest story
    if (it.t === "tlbtn") {
      const tr = tlRowOf(scr);
      if (it.act === "playtl") return startCinema(scr); // 7 Dec: Play the timeline (and Watch while you wait) → Cinematic Mode, not the story player
      if (TLV.view === it.act) return;
      TLV.view = it.act; st.offs[tr] = 0;
      // Focus stays on the button; Down then lands on this year (Years) or the newest story (Months)
      st.cols[tr] = it.act === "years" ? Math.max(0, tlYears().indexOf(thisYear)) : tlStories().length - 1;
      scr.lastHero = null;
      return redraw(it.key);
    }
    if (it.t === "chip") {
      if (TLV.filter === it.f) return;
      TLV.filter = it.f;
      Object.keys(st.cols).forEach((k) => { if (+k > 2) { delete st.cols[k]; delete st.offs[k]; } }); // new rails start at their first card
      return redraw(it.key);
    }
    if (it.t === "moment") {
      const m = MOMENTS[it.id];
      if (m.bulk) { LSTATE.moment = null; return go("moment/" + it.id); } // a big upload opens month by month first (Play all is focused)
      const ids = scr.rows[r].items.filter((x) => x.t === "moment" && !MOMENTS[x.id].bulk).map((x) => x.id);
      return openViewer(ids, Math.max(0, ids.indexOf(it.id)), { route: back, key: scr.sname, focusId: it.key });
    }
    if (it.t === "photo") return openViewer(["m-bulk"], 0, { route: back, key: scr.sname, focusId: it.key }, it.idx);
    if (it.t === "memory" || it.t === "person" || it.t === "featured") {
      const queue = it.t === "featured" ? newestMems() : scr.rows[r].items.filter((x) => x.t === "memory" || x.t === "person").map((x) => x.id);
      return playMemory(it.id, queue, { route: back, key: scr.sname });
    }
    if (it.t === "btn") {
      if (it.act === "playall") return openViewer(["m-bulk"], 0, { route: back, key: scr.sname, focusId: it.key }, 0);
    }
  }

  /* ----- Row builders ----- */
  const M = (id) => ({ t: "moment", id, key: "mo:" + id });
  const MM = (id) => ({ t: MEM[id].kind === "person" ? "person" : "memory", id, key: "me:" + id }); // People rail: faces
  const MC = (id) => ({ t: "memory", id, key: "me:" + id }); // mixed rails: everything as a wide memory card
  function momentRows() {
    const visible = Object.keys(MOMENTS).filter((id) => !MOMENTS[id].hidden);
    const care = isCare();
    // On a care TV the care home's posts mix into Recent by date, as in Figma 11-A.
    const recent = (care ? ["m-tom-new", "c-concert", "m-bulk", "m-vid-p", "m-long-l", "m-mix", "m-shapes", "c-scones", "m-long-p", "c-dog", "c-music", "m-tom-video", "m-cake", "m-may-video", "m-may", "m-ed-video", "m-autumn", "m-drawing", "m-dinner", "m-may-sofa", "m-newborn"]
      : ["m-tom-new", "m-bulk", "m-vid-p", "m-long-l", "m-mix", "m-shapes", "m-long-p", "m-tom-video", "m-cake", "m-may-video", "m-may", "m-ed-video", "m-autumn", "m-drawing", "m-dinner", "m-may-sofa", "m-newborn"]).filter((id) => visible.includes(id));
    const older = ["m-boxing", "m-xmas-video", "m-xmas-day", "m-xmas-baking", "m-xmas-tree"];
    const mine = recent.concat(older);
    const byPerson = (p) => mine.filter((id) => MOMENTS[id].by === p).map(M);
    const isFam = (id) => MOMENTS[id].fam !== "community";
    const fam = (f) => Object.keys(MOMENTS).filter((id) => MOMENTS[id].fam === f && !MOMENTS[id].hidden).map(M);
    const isVid = (id) => MOMENTS[id].items[0].type === "video";
    return {
      recent: { title: "Recent from everyone", items: recent.map(M) },
      // Care TV: the care home's own rail, straight after Recent (Figma 11-A "From Cheltenham Manor · Community").
      community: care ? { title: "From " + TV.community, items: fam("community"), hint: "posts from the care home" } : null,
      // After the family member rails: videos, last Christmas, then the other families on this TV (home TV only; Margaret has one family).
      members: [["sarah", "Sarah’s moments"], ["ed", "Ed’s moments"], ["may", "May’s moments"], ["tom", "Tom’s moments"]].map(([p, t]) => ({ title: t, items: byPerson(p) }))
        .concat([
          { title: "Videos", items: mine.filter((id) => isVid(id) && isFam(id)).map(M) },
          { title: "Last Christmas", items: older.map(M), hint: "December 2025" },
        ].concat(care ? [] : [
          { title: "From The Nguyens", items: fam("nguyens"), hint: "also on this TV" },
          { title: "From The Wilsons", items: fam("wilsons"), hint: "also on this TV" },
        ])),
    };
  }
  function memoryRows() {
    const fresh = memIds().filter((id) => MEM[id].isNew);
    return [
      { title: "New memories", items: fresh.map(MC), hint: "made by TeaTime from the family’s photos" },
      { title: "People", items: memIds("person").map(MM) },
      { title: "Events", items: memIds("event").map(MM) },
      { title: "Places", items: memIds("place").map((id) => Object.assign(MM(id), { land: true })) },
      { title: "Looking back", items: memIds("timeline").map(MM) },
    ]; // 1 Dec: Memory channels removed (May chose Live instead: the family say hi while you watch)
  }
  function homeRows() {
    const { recent, members, community } = momentRows();
    return (community ? [recent, community] : [recent]).concat(memoryRows(), members);
  }


  /* ----- Timeline Home (25 Nov): the family timeline first, then Show chips and the rails ----- */
  const ST = (id) => ({ t: "story", id, key: "st:" + id });
  const SHOW = [["all", "All"], ["people", "People"], ["years", "Years"], ["month", "Month"], ["events", "Events"], ["places", "Places"], ["lastyear", "This Time Last Year"], ["fav", "Favourites"]];
  /* ----- For you (30 Nov, an option): what matters to the person watching, right now ----- */
  // Up to three stories (two on a care TV), each with its reason instead of a rank (family moments are never numbered).
  // In order: new and not watched yet → a family date coming up → a year ago this month → a favourite. Nothing worth
  // showing → no panel. Watching a story takes it off the list (the next one moves up).
  const TODAY = new Date(2026, 10, 30); // the prototype's "today"
  const watched = new Set(store.get("watched", []));
  const markWatched = (id) => { if (watched.has(id)) return; watched.add(id); store.set("watched", [...watched]); };
  const FAV_STORIES = ["tl-drawing", "tl-torquay"]; // hearted on the phone (prototype sample)
  function forYouPicks() {
    const ss = tlStories(), out = [], add = (st, p) => { if (st && !out.some((x) => x.s === st)) out.push(Object.assign({ s: st }, p)); };
    const dayOf = (x) => new Date(+x.m.slice(0, 4), +x.m.slice(5) - 1, x.d), ago = (x) => Math.round((TODAY - dayOf(x)) / 864e5);
    const short = (x) => x.d + " " + MONTHS[+x.m.slice(5) - 1].slice(0, 3);
    const when = (x) => { const n = ago(x); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 7 ? "on " + storyDate(x).split(" ")[0] : short(x); };
    const fromName = (x) => (x.fam === "community" ? TV.community : names(storyFrom(x)));
    // 1 · new and not watched yet (sent in the last 30 days, or someone just added to it)
    ss.filter((x) => (ago(x) <= 30 || storyNewFrom(x)) && !watched.has(x.id)).reverse().forEach((x) => {
      const nf = storyNewFrom(x);
      add(x, { kind: "new", tag: "New", who: nf ? [nf] : x.fam === "community" ? [] : storyFrom(x), sub: "From " + (nf ? PEOPLE[nf].name : fromName(x)) + DOT + when(x) });
    });
    // 2 · a family date coming up: Christmas, with last year's Christmas
    const xmas = new Date(TODAY.getFullYear(), 11, 25), toXmas = Math.round((xmas - TODAY) / 864e5);
    if (toXmas > 0 && toXmas <= 40) { const x = ss.find((y) => y.m === TODAY.getFullYear() - 1 + "-12" && y.d === 25); add(x, { kind: "date", tag: "Christmas in " + toXmas + " days", sub: x ? "Last year" + DOT + short(x) + " " + x.m.slice(0, 4) : "" }); }
    // 3 · a year ago (within a month either side of this day last year)
    ss.filter((x) => Math.abs(ago(x) - 365) <= 30).forEach((x) => add(x, { kind: "ago", tag: "1 year ago", sub: short(x) + " " + x.m.slice(0, 4) }));
    // 4 · a favourite
    FAV_STORIES.map((id) => ss.find((x) => x.id === id)).forEach((x) => add(x, { kind: "fav", tag: "Your favourite", sub: x ? "From " + fromName(x) : "" }));
    return out.slice(0, isCare() ? 2 : 3);
  }
  // For you (30 Nov): always on, top right of the Home hero, on the Timeline page. Up to three picks (two on a care TV), each
  // carrying its reason in its shape. Two designs, each paired with timeline looks (1 Dec; Tea leaves and One at a time removed):
  //  · Stamps (Playhead, Depth corridor) — perforated stamps, slightly tilted, like post from the family; the reason is printed
  //    on the stamp and a postmark carries the date. The one you're on straightens up and lifts.
  //  · Orbit (Photo string, Scrapbook) — round photos on a soft dotted curve that sways; it turns towards the one you're on.
  // Moving onto any of them shows its title and one quiet line, and plays its story behind the text. OK plays it.
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  const fyWho = (p) => (p.who && p.who.length ? PEOPLE[p.who[0]].name : "");
  const fyWord = (p) => ({ new: "New", date: p.tag.replace("Christmas in", "In"), ago: "A year ago", fav: "Favourite" })[p.kind];
  const fyMore = (p) => (p.kind === "date" ? "Christmas" + DOT + p.sub.replace("Last year" + DOT, "last year, ") : p.sub);
  const fyMoreHtml = (p) => '<span class="fy-more"><b>' + storyTitle(p.s) + "</b><span>" + fyMore(p) + "</span></span>";
  const fyOpen = (p, i, style, extra) => '<div class="fy-bub fy-' + p.kind + '" data-f data-act="fy" data-id="' + p.s.id + '"' + (extra || "") + ' style="' + style + "--i:" + i + '">';
  const FY_STAMPS = [[1150, 200, -6], [1400, 250, 4], [1650, 186, -3]]; // left, top, tilt
  const FY_ORBIT = { cx: 1760, cy: 840, r: 600, ang: [145, 122, 99] }; // a circle mostly off-screen; the picks sit on its upper-left arc
  function forYouHtml() {
    const picks = forYouPicks(); if (!FORYOU_ON || !picks.length) return "";
    const d = TLV.foryou;
    if (d === "stamps") return '<div class="fy-set fy-d-stamps">' + picks.map((p, i) => { const [l, t, ang] = FY_STAMPS[i], x = p.s;
        const label = p.kind === "new" ? "New" + (fyWho(p) ? DOT + fyWho(p) : "") : p.kind === "fav" ? HEART + " Favourite" : fyWord(p);
        return fyOpen(p, i, "left:" + l + "px;top:" + t + "px;--a:" + ang + "deg;") +
          '<div class="fy-stampwrap"><div class="fy-paper"><i style="background-image:url(' + storyCover(x) + ')"></i><b>' + label + "</b></div>" +
          '<span class="fy-post"><span>' + x.d + " " + MONTHS[+x.m.slice(5) - 1].slice(0, 3) + "</span><span>" + x.m.slice(0, 4) + "</span></span></div>" +
          fyMoreHtml(p) + "</div>"; }).join("") + "</div>";
    { const o = FY_ORBIT, rad = (g) => (g * Math.PI) / 180, pt = (g) => [o.cx + o.r * Math.cos(rad(g)), o.cy - o.r * Math.sin(rad(g))];
      const [ax, ay] = pt(170), [bx, by] = pt(78);
      return '<div class="fy-set fy-d-orbit"><div class="fy-sway"><div class="fy-turn">' +
        '<svg class="fy-arc" viewBox="0 0 1920 1080" aria-hidden="true"><path d="M' + ax.toFixed(0) + " " + ay.toFixed(0) + " A " + o.r + " " + o.r + " 0 0 1 " + bx.toFixed(0) + " " + by.toFixed(0) + '"/></svg>' +
        picks.map((p, i) => { const [x, y] = pt(o.ang[i]);
          return fyOpen(p, i, "left:" + (x - 120).toFixed(0) + "px;top:" + (y - 60).toFixed(0) + "px;", ' data-ang="' + o.ang[i] + '"') +
            '<div class="fy-orb"><i style="background-image:url(' + storyCover(p.s) + ')"></i>' + (p.kind === "fav" ? '<span class="fy-heart">' + HEART + "</span>" : "") + "</div>" +
            '<span class="fy-word">' + fyWord(p) + "</span>" + fyMoreHtml(p) + "</div>"; }).join("") + "</div></div></div>"; }
  }
  function fyOnFocus(el) { // Orbit: the curve turns a little towards the pick you're on, and back when you leave
    const turn = $(".fy-turn", stage); if (!turn) return;
    const a = el && el.dataset && el.dataset.ang != null ? +el.dataset.ang : null;
    turn.style.setProperty("--rot", (a == null ? 0 : (a - FY_ORBIT.ang[1]) * 0.5) + "deg");
  }
  // Remote: Right from Play the timeline → the first bubble; Left/Right along them (Left from the first → back to the button);
  // Up → profile chip; Down → back to the button. OK plays it, and the timeline lands on that story afterwards.
  // Focusing a bubble shows its story behind the text.
  function fyKeys(k, scr, st) {
    const items = $$(".fy-bub", stage); if (!items.length) return false;
    const onFy = focused && focused.classList.contains("fy-bub");
    const toBar = () => { setFocus(scr.el(0, scr.rows[0].items.length - 1)); return true; };
    if (onFy) {
      const i = items.indexOf(focused);
      if (k === "left") { if (i > 0) setFocus(items[i - 1]); else toBar(); return true; }
      if (k === "right") { if (i < items.length - 1) setFocus(items[i + 1]); return true; }
      if (k === "up") { setFocus($("#chip", stage)); scr.layout(); return true; }
      if (k === "down") return toBar();
      if (k === "ok") { playPick(focused.dataset.id, scr); return true; }
      return true;
    }
    const row = scr.rows[st.row];
    if (k === "right" && !st.onChip && row && row.type === "tlbar" && (st.cols[st.row] || 0) === row.items.length - 1) { setFocus(items[0]); return true; }
    return false;
  }
  function playPick(id, scr) {
    const st = lstate("home"), tr = tlRowOf(scr);
    if (tr >= 0 && TLV.view === "months") { const c = scr.rows[tr].items.findIndex((x) => x.id === id); if (c >= 0) { st.cols[tr] = c; st.tlCol = c; st.row = tr; } }
    playStory(id, { route: "home", key: "home" });
  }
  const FAVOURITES = ["m-drawing", "m-long-p", "m-cake", "m-xmas-day", "m-may-video", "m-autumn"]; // hearted on the phone (prototype sample)
  const tlTitle = () => (isCare() ? "Margaret’s timeline" : "The Johnsons’ timeline");
  function tlMonths() { // every month from the first story to this month, so empty months still show on the line
    const ss = tlStories(); if (!ss.length) return [];
    const out = []; let [y, m] = ss[0].m.split("-").map(Number);
    if (fewOn()) [y, m] = [2026, 9]; // one story: still the whole 3 months (Sep – Nov), even before and after it
    const [ey, em] = THIS_MONTH.split("-").map(Number);
    while (y < ey || (y === ey && m <= em)) { out.push(y + "-" + pad2(m)); m++; if (m > 12) { m = 1; y++; } }
    return out;
  }
  const tlYears = () => [...new Set(tlStories().map((s) => s.m.slice(0, 4)))];
  function showRows(f) {
    const { recent, members, community } = momentRows();
    const top = community ? [recent, community] : [recent];
    const ss = tlStories().slice().reverse(); // newest first in rails
    const R = (title, items, hint) => ({ title, items, hint });
    if (f === "people") return (launch ? [] : [R("People", memIds("person").map(MM), "everyone named on the phones")]).concat(members.slice(0, 4));
    if (f === "years") return tlYears().reverse().map((y) => R(y, ss.filter((s) => s.m.startsWith(y)).map((s) => ST(s.id)), "stories"));
    // 3 Dec (May): Month: the month recaps, then a rail for each month's stories, newest first (like Years)
    if (f === "month") return [R("Month recaps", memIds("timeline").filter((id) => MEM[id].label === "Month recap").map(MC), "each month’s best photos")]
      .concat([...new Set(ss.map((s) => s.m))].map((m) => R(monthLabel(m), ss.filter((s) => s.m === m).map((s) => ST(s.id)), "stories")));
    if (f === "events") return [R("Named stories", ss.filter((s) => s.title).map((s) => ST(s.id)), "named on the phone")].concat(launch ? [] : [R("Events", memIds("event").map(MM), "made by TeaTime")]);
    // 8 Dec (May): no rail per country and no country chips; the country shows in the hero and on the title card
    if (f === "places") return [R("Stories with a place", ss.filter((s) => s.place).map((s) => Object.assign(ST(s.id), { land: true }))), R("Places", memIds("place").map((id) => Object.assign(MM(id), { land: true })), "made by TeaTime")];
    if (f === "lastyear") return [R("This time last year", ss.filter((s) => s.m === "2025-11" || s.m === "2025-12").map((s) => ST(s.id)), "November – December 2025"),
      R("A year ago", memIds("timeline").filter((id) => MEM[id].label === "This time last year").map(MC)), members.find((r) => r.title === "Last Christmas")].filter(Boolean);
    if (f === "fav") return [R("Favourites", FAVOURITES.map(M), "hearted on the phone")];
    // All: the rails from the Classic Home, with a rail for each memory type
    return homeRows();
  }
  function tlHomeRows() {
    const ss = tlStories();
    const timeline = tlOne() ? [ST(ss[0].id)] : TLV.view === "years" ? tlYears().map((y) => ({ t: "year", y, key: "yr:" + y }))
      : ss.map((s) => ST(s.id));
    const n = ss.length, people = [...new Set(ss.flatMap(storyFrom))].filter((p) => !["activities", "priya"].includes(p)).length;
    const ok = (r) => r && r.items && r.items.length;
    // 30 Nov (calmer, after Netflix's thinking): one obvious button under the story. 1 Dec (May): Months · Years sits beside it,
    // quieter (a small two-way switch), instead of at the end of the month names.
    const head = [
      { type: "tlbar", map: false, title: tlTitle(), hint: n + " stories" + DOT + "from " + people + " of the family", items: [{ t: "tlbtn", act: "playtl", label: arriving() ? FIRST_WORDS.cta : "Play the Timeline", key: "tl:playtl" },
        { t: "tlbtn", act: "months", label: "Months", key: "tl:months" }, { t: "tlbtn", act: "years", label: "Years", key: "tl:years" }] },
      { type: "timeline", title: "Timeline", items: timeline },
    ];
    // Buttons at the top: Timeline is the timeline + every rail; each other button is a page of its own rails (no timeline)
    return head.concat([{ type: "chips", title: "Show", items: SHOW.map(([f, label]) => ({ t: "chip", f, label, key: "chip:" + f })) }], showRows(TLV.filter).filter(ok));
  }
  const TL_IDX = () => 1; // where the timeline sits on the Timeline page: right after its controls
  const tlRowOf = (scr) => (scr && scr.rows ? scr.rows.findIndex((r) => r.type === "timeline") : -1); // -1 on a top-button page without the timeline
  function tlRowHtml(r, ri) {
    const at = (it, c, cls, extra) => ' class="' + cls + '" data-f data-act="open" data-r="' + ri + '" data-c="' + c + '" data-key="' + it.key + '"' + (extra || "");
    if (r.type === "tlbar") { // the one button in the hero, solid white: you always know what to press; Months · Years beside it, quiet
      const play = r.items[0], seg = r.items.slice(1);
      return '<section class="row row-tlbar" data-row="' + ri + '"><div class="tlbar"><div class="tlbar-btns"><span' + at(play, 0, "btn is-play") + ">" + playIc + play.label + "</span>" +
        '<div class="seg tl-seg">' + seg.map((it, c) => "<span" + at(it, c + 1, "btn seg-btn" + (TLV.view === it.act ? " is-on" : "")) + ">" + it.label + "</span>").join("") + "</div>" +
        "</div></div></section>";
    }
    if (r.type === "chips") {
      return '<section class="row row-chips" data-row="' + ri + '"><div class="show-chips"><span class="show-lbl">' + r.title + "</span>" +
        r.items.map((it, c) => "<span" + at(it, c, "show-chip" + (TLV.filter === it.f ? " is-on" : "")) + ">" + it.label + "</span>").join("") + "</div></section>";
    }
    if (r.type !== "timeline") return null;
    let c = 0, html = "";
    if (TLV.view === "years" && !tlOne()) {
      html = r.items.map((it) => {
        const list = tlStories().filter((s) => s.m.startsWith(it.y)), cover = storyCover(list.slice().sort((a, b) => storyFrom(b).length - storyFrom(a).length)[0]);
        return '<div class="tl-month tl-yearcol" data-m="' + it.y + '"><div class="tl-stories"><div class="tl-story"><div' + at(it, c++, "tl-thumb tl-yearcard", ' style="background-image:url(' + cover + ')"') +
          '><div class="scrim"></div><b>' + it.y + "</b><span>" + list.length + (list.length === 1 ? " story" : " stories") + '</span></div><i class="tl-dot"></i></div></div><div class="tl-mlabel">' + it.y + "</div></div>";
      }).join("");
    } else {
      const ss = tlStories(), months = tlMonths();
      const groups = tlOne() && TLV.view === "years" ? [{ m: ss[0].m.slice(0, 4), list: ss, lbl: ss[0].m.slice(0, 4) }] // one story, Years: its card on the year
        : months.map((mo) => ({ m: mo, list: ss.filter((s) => s.m === mo), lbl: MONTHS[+mo.slice(5) - 1].slice(0, 3) }));
      html = groups.map((g, gi) => {
        const mo = g.m, inMonth = g.list; // (30 Nov: the "Sarah and Ed joined" markers on the line were removed)
        const cards = inMonth.map((s) => {
          const shared = storyFrom(s).length > 1, nf = storyNewFrom(s), vid = storyItems(s).some((x) => x.type === "video");
          return '<div class="tl-story' + (shared ? " is-shared" : "") + '"><div' + at(ST(s.id), c++, "tl-thumb", ' style="background-image:url(' + storyCover(s) + ')"') + ">" +
            (nf ? '<span class="pill-new">New</span>' : "") + (vid ? '<span class="tl-vid"><img src="' + A("icon-play.svg") + '" alt=""></span>' : "") + '</div><i class="tl-dot"></i></div>';
        }).join("");
        const yr = mo.slice(0, 4), newYear = gi > 0 && mo.endsWith("-01") && groups[gi - 1].m !== mo; // a marker only where the year changes: the pinned year already names the start (8 Dec: with one story the line is short, and "2026" showed twice)
        const lbl = g.lbl;
        return (newYear ? '<div class="tl-ymark" data-y="' + yr + '"><span>' + yr + "</span></div>" : "") + // the year marker on the line
          '<div class="tl-month' + (inMonth.length ? "" : " is-empty") + '" data-m="' + mo + '"><div class="tl-stories">' + (cards || '<div class="tl-story tl-gap"><i class="tl-dot"></i></div>') + '</div><div class="tl-mlabel">' + lbl + "</div></div>";
      }).join("");
    }
    const pin = TLV.view !== "years" ?'<div class="tl-pinyear" id="tlPinYear"></div>' : ""; // the year you're on, pinned at the far left
    // the month's name huge and faint behind; no playhead arrow (3 Dec, May: it pointed into the centre card; the big pink dot marks the place)
    return '<section class="row row-timeline look-playdepth' + (tlOne() ? " is-one" : "") + '" data-row="' + ri + '"><div class="tl-ghost" id="tlGhost"></div>' +
      '<div class="tl-tilt"><div class="tiles tl-tiles"><div class="tl-line"><i class="tl-fill" id="tlFill"></i></div>' + html + "</div></div>" + pin + "</section>";
  }
  // The strip's real length (the last month's right edge; scrollWidth would include the line running off-screen)
  const tlWidth = (tiles) => { const last = tiles.lastElementChild; return last ? last.offsetLeft + last.offsetWidth : 0; };
  // After every move: the line fills pink up to the focused story ("the year so far") and its month name turns pink.
  function tlAfterLayout(scr, st) {
    const home = stage.querySelector(".tlhome"), tlRow = scr.rows.findIndex((r) => r.type === "timeline");
    if (home) { home.classList.toggle("on-rails", st.row > tlRow && !st.onChip); home.classList.toggle("on-tl", !st.onChip && st.row === tlRow); }
    const fc = st.cols[tlRow] || 0, el = scr.el(tlRow, fc), fill = $("#tlFill", stage);
    if (!el || !fill) return;
    const story = el.closest(".tl-story"), month = el.closest(".tl-month"), tiles = fill.closest(".tiles");
    fill.parentNode.style.width = tlWidth(tiles) + "px";
    fill.style.width = story.offsetLeft + story.offsetWidth / 2 + "px"; // offsets are relative to the timeline strip
    $$(".tl-month", stage).forEach((m) => m.classList.toggle("is-cur", m === month));
    playDepth(tiles, fc, el); // the cards gather around the playhead, turned and fading (below)
    const g = $("#tlGhost", stage), m = month && month.dataset.m; // the month's name sits huge behind
    if (g && m && g.dataset.m !== m) { g.dataset.m = m; g.classList.remove("is-in"); void g.offsetWidth; g.textContent = /^\d{4}$/.test(m) ? m : MONTHS[+m.slice(5) - 1]; g.classList.add("is-in"); }
    const py = $("#tlPinYear", stage), y = m && m.slice(0, 4); // pinned year: rolls over when you cross into another year
    if (py && y && py.dataset.y !== y) {
      const was = py.dataset.y, dir = was ? (y > was ? "up" : "down") : ""; py.dataset.y = y;
      const old = py.querySelector("span:not(.is-out)"); if (old && dir) { old.className = "is-out out-" + dir; setTimeout(() => old.remove(), 600); } else if (old) old.remove();
      py.insertAdjacentHTML("beforeend", '<span class="' + (dir ? "in-" + dir : "") + '">' + y + "</span>");
    }
    st.tlCol = fc;
    $$(".tl-thumb.is-cur", tiles).forEach((t) => t !== el && t.classList.remove("is-cur")); el.classList.add("is-cur"); // the others dim
  }
  // Playhead + Depth (2 Dec): Playhead's line, dots, month names and fixed playhead; Depth's corridor of cards above it.
  // 2 Dec (May, after seeing it): the cards gather around the playhead the way Depth stacks them (close, overlapping as they
  // recede) instead of each standing over its own dot, which left wide gaps; Depth's turn (64°), depth and fade; Depth's
  // borders. The line underneath keeps every story's dot and the month names, so it still tells the time. The strip and the
  // cards move on one timing, so nothing wobbles (Depth's lesson, 1 Dec).
  function playDepth(tiles, fc, el) {
    const fs = el.closest(".tl-story"), fx = fs.offsetLeft + fs.offsetWidth / 2; // where the focused card sits: on the playhead
    const first = !tiles.dataset.pd; tiles.dataset.pd = "1";
    $$(".tl-thumb", tiles).forEach((t) => {
      const st = t.closest(".tl-story"), home = st.offsetLeft + st.offsetWidth / 2; // where it would sit, over its dot
      const d = +t.dataset.c - fc, a = Math.abs(d), s = Math.sign(d);
      const x = a ? s * (250 + (a - 1) * 96) : 0; // Depth's spacing, opened up a little (3 Dec, May): 250 to the first neighbour, then 96 a step
      t.style.setProperty("--dx", Math.round(fx + x - home) + "px");
      t.style.setProperty("--tz", (a ? -200 - a * 170 : 0) + "px");
      t.style.setProperty("--ry", (a ? -s * 64 : 0) + "deg"); // left of the playhead: turned to face the middle; right: mirrored
      t.style.setProperty("--op", String(a > 9 ? 0 : Math.max(0.18, 1 - a * 0.09)));
      t.style.zIndex = 50 - Math.min(a, 49); // nearer cards in front
      if (first) t.style.transition = "none"; // the first layout lands without flying in
    });
    if (first) requestAnimationFrame(() => requestAnimationFrame(() => $$(".tl-thumb", tiles).forEach((t) => (t.style.transition = ""))));
  }
  /* ----- Cinematic Mode: the timeline's own player (7 Dec, client feedback) ----- */
  // Three ways things play, so nobody wonders what plays where: Play the timeline → Cinematic Mode; a moment, a story or a
  // memory (from the timeline or a rail) → the standard player; left alone 2 minutes, anywhere → the memory wall.
  // Cinematic Mode is not the standard player: Home itself plays. Everything but the photo, the story's words and the
  // timeline's thin line fades away, and the timeline moves on by itself, oldest to newest, one story every 8 s (the hero
  // changes, the caption types out, the playhead moves along the line). "Watch while you wait" on first use is the same.
  // It never starts by itself any more (it used to, after 15 s on the timeline). OK pauses and plays on; Left / Right go to
  // the story before / after; Back (or Up / Down) stops it on that story. After the newest story it stops there.
  function noteInput() { AUTO.last = performance.now(); return false; }
  function cinePill() {
    const old = $("#cinePill", stage); if (old) old.remove();
    if (!CINE.on || current !== "home") return;
    stage.insertAdjacentHTML("beforeend", '<div class="cine-pill' + (CINE.paused ? " is-paused" : "") + '" id="cinePill"><i></i><b>' + (CINE.paused ? "Paused" : "Playing the timeline") +
      '</b><span class="sep">OK ' + (CINE.paused ? "plays on" : "pauses") + DOT + "Back stops</span></div>");
  }
  function startCinema(scr) {
    const tr = tlRowOf(scr); if (tr < 0) return;
    const st = lstate("home"); st.row = tr; st.onChip = false; st.onTabs = false;
    CINE.on = true; CINE.paused = false; CINE.last = performance.now();
    AUTO.moving = true; setFocus(scr.el(tr, 0)); AUTO.moving = false; // from the oldest story
    setCinema(true); cinePill();
    clearInterval(CINE.t); CINE.t = setInterval(() => cineTick(), 100);
  }
  function stopCinema() {
    if (!CINE.on) return;
    CINE.on = false; CINE.paused = false; clearInterval(CINE.t);
    setCinema(false); const p = $("#cinePill", stage); if (p) p.remove();
    liveClear();
  }
  function cineStep(d) {
    const scr = S.home, tr = tlRowOf(scr), st = lstate("home"); if (tr < 0) return stopCinema();
    const n = scr.rows[tr].items.length, col = (st.cols[tr] || 0) + d;
    if (col >= n) return stopCinema(); // the newest story has had its turn: it stops there
    CINE.last = performance.now();
    AUTO.moving = true; setFocus(scr.el(tr, Math.max(0, col))); AUTO.moving = false;
  }
  function cineTick() {
    if (current !== "home") return stopCinema();
    if (CINE.paused || document.hidden || toastState.countdown) { CINE.last = performance.now(); return; }
    if (performance.now() - CINE.last >= 8000 * PACE()) cineStep(1);
  }
  function cineKey(k) {
    if (k === "ok") { CINE.paused = !CINE.paused; CINE.last = performance.now(); cinePill(); return true; }
    if (k === "left" || k === "right") { cineStep(k === "right" ? 1 : -1); return true; }
    stopCinema(); return true; // Back, Up, Down: stop on this story
  }
  function setCinema(on) {
    AUTO.cinema = on; const h = stage.querySelector(".tlhome"); if (h) h.classList.toggle("is-cinema", on);
  }
  function autoTick(scr) {
    return; // 7 Dec: the timeline no longer plays itself; Play the timeline starts Cinematic Mode (startCinema)
    const now = performance.now(); // eslint-disable-line no-unreachable
    if (STILL || current !== "home" || S.home !== TL_HOME || document.hidden || toastState.countdown) return;
    const st = lstate("home");
    const tr = tlRowOf(scr);
    if (tr < 0 || st.row !== tr || st.onChip || st.onTabs || $(".dialog-back", stage)) return; // only while you're on the timeline itself
    if (now - AUTO.last < AUTO.wait) return;
    if (!AUTO.cinema) setCinema(true);
    const n = scr.rows[tr].items.length;
    if (now - AUTO.lastStep < 8000 * PACE()) return;
    AUTO.lastStep = now;
    const next = scr.el(tr, ((st.cols[tr] || 0) + 1) % n);
    if (next) { AUTO.moving = true; setFocus(next); AUTO.moving = false; }
  }
  const TL_HOME = railScreen("home", { chip: true, home: true, tl: true, pin: (scr) => tlRowOf(scr), base: 554, rows: tlHomeRows, rowHtml: tlRowHtml, afterLayout: tlAfterLayout,
    land(scr, st) { const tr = tlRowOf(scr); if (tr < 0) return; st.row = tr; st.cols[tr] = scr.rows[tr].items.length - 1; // land on the newest story, at the right end of the line
      if (FIRST.greet) { st.row = 0; st.cols[0] = 0; } }, // first use: on the one button ("Watch while you wait"), so OK plays straight away
    copyTop: () => (FIRST.t0 && TLV.arrpos === "title" && arrHtml() ? arrBox() : ""), // option: the arriving status above the title
    // First use: the newest story plays behind "Welcome, Lisa." until you move to another story (or leave Home)
    greetCopy(it) { if (!FIRST.greet) return null; if (FIRST.greetId == null) FIRST.greetId = it.id; if (it.id !== FIRST.greetId) { FIRST.greet = false; return null; } return greetHtml(); },
    idleHero: (scr) => { const tr = tlRowOf(scr); return tr < 0 ? null : scr.item(tr, Math.min(lstate("home").cols[tr] || 0, scr.rows[tr].items.length - 1)); },
    // the focused story always sits in the middle, on the playhead; the strip slides under it
    tlOffset(tiles, cel) { const s = cel.closest(".tl-story"); return s.offsetLeft + s.offsetWidth / 2 - 880; },
    keyHook: (k, scr, st) => fyKeys(k, scr, st),
    actHook(a, el, scr) {
      if (a === "fy") { playPick(el.dataset.id, scr); return true; }
      return false;
    },
    onMount(scr) {
      const home = $(".tlhome", stage);
      if (tlRowOf(scr) >= 0) home.insertAdjacentHTML("beforeend", forYouHtml()); // For you: on the Timeline page only
      // 3 Dec (Ed, May): a sign there is more below. A down arrow in the middle, under the timeline, that bobs twice when Home opens;
      // it goes once you move down to the chips and rails (and while the timeline plays itself). Clicking it goes down too.
      const tr = tlRowOf(scr); if (tr >= 0 && scr.rows[tr + 1]) home.insertAdjacentHTML("beforeend", moreBelowHtml(tr + 1)); // the sign there is more below
      const chipEl = $("#chip", stage); if (FIRST.t0 && TLV.arrpos === "top" && chipEl) chipEl.insertAdjacentHTML("beforebegin", arrBox()); // first use: the arriving status in the top bar
      AUTO.last = performance.now(); AUTO.wait = 5000; AUTO.lastStep = performance.now(); setCinema(CINE.on); cinePill(); // a redraw keeps Cinematic Mode going
      scr.arrCount = tlStories().length; scr.arrDone = !arriving(); clearInterval(scr.arrIv);
      if (FIRST.t0 && (!scr.arrDone || (FIRST.doneAt && performance.now() - FIRST.doneAt < 6000))) scr.arrIv = setInterval(() => arrivalTick(scr), 400);
    },
    onUnmount(scr) { clearInterval(AUTO.timer); AUTO.cinema = false; clearInterval(scr.arrIv); FIRST.greet = false; const p = $("#cinePill", stage); if (p) p.remove(); },
    featured: () => null });
  S.home = TL_HOME;
  S.memories = railScreen("memories", { back: "home", crumb: "Memories", rows: memoryRows });
  S.moment = railScreen("moment", {
    back: "home",
    rows(id) {
      const m = MOMENTS[id] || MOMENTS["m-bulk"];
      const rows = [{ type: "buttons", items: [{ t: "btn", act: "playall", label: "Play All " + m.items.length, key: "btn:playall" }] },
        { title: "Memories from this upload", items: (m.memories || []).filter(visibleMem).map(MC) }];
      BULK_MONTHS.forEach(([mo]) => {
        const items = m.items.filter((x) => x.m === mo);
        rows.push({ title: monthLabel(mo) + DOT + items.length + " photos", items: items.map((x) => ({ t: "photo", idx: x.idx, key: "ph:" + x.idx })) });
      });
      return rows;
    },
    featured: () => ({ t: "bulkhead", idx: 0 }),
  });

  /* ================= New moment arriving (toast on Home only) ================= */
  const toastState = { countdown: false };
  function newMoment() {
    const m = MOMENTS["m-tom-new"];
    m.hidden = false; m.isNew = true;
    if (current !== "home") return false; // never steal focus outside Home: it waits in Recent with a New pill
    rerender();
    clearToast();
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<div class="thumb" style="background-image:url(' + m.items[0].src + ')"></div><div><b>New from Tom</b><span>Plays in 5 s' + DOT + 'press Back to stay here</span></div><div class="drain"></div>';
    stage.appendChild(t);
    setTimeout(() => { const d = $(".drain", t); if (d) d.classList.add("is-run"); }, 600);
    toastState.countdown = true;
    toastTimer = setTimeout(playArrival, 5600);
    return true;
  }
  function cancelArrival() { toastState.countdown = false; clearToast(true); }
  function playArrival() {
    toastState.countdown = false; clearToast();
    openViewer(["m-tom-new"], 0, { route: "home", key: "home", focusId: "mo:m-tom-new" });
  }
  function rerender() { // redraw the current rail screen in place, keeping focus on the same card
    if (!screen || !screen.rows) return;
    const st = lstate(screen.sname);
    if (focused && focused.dataset.key) st.focusId = focused.dataset.key;
    screen.unmount && screen.unmount();
    stage.innerHTML = screen.html(screen.arg);
    focused = null;
    screen.mount(screen.arg);
  }

  /* ================= Photo shapes ================= */
  // Every photo and video is shown whole (never cropped by more than a sliver). Its real shape, measured from the file, picks the layout:
  //   wide (16:9-ish)          → full screen
  //   std  (4:3, 3:2)          → whole photo, full height, centred; blurred copy fills the sides; text over the bottom
  //   tall (square → 9:16)     → framed on the right, sized to its shape; sender and caption on the left
  //   pano (wider than 2.2:1)  → whole photo across the top; blurred copy fills the rest; text below
  const RATIO = {}, measuring = {};
  function measure(it) {
    if (it.type === "video" || RATIO[it.src] || measuring[it.src]) return measuring[it.src] || Promise.resolve();
    return (measuring[it.src] = new Promise((ok) => { const i = new Image(); i.onload = () => { RATIO[it.src] = i.naturalWidth / i.naturalHeight; ok(); }; i.onerror = ok; i.src = it.src; }));
  }
  const ratioOf = (it) => (it.type === "video" ? (it.o === "p" ? 9 / 16 : 16 / 9) : RATIO[it.src] || (it.o === "p" ? 0.75 : 16 / 9));
  const shapeOf = (r) => (r > 2.2 ? "pano" : r >= 1.6 ? "wide" : r >= 1.2 ? "std" : "tall");
  setTimeout(() => { Object.values(MOMENTS).forEach((m) => m.items.forEach(measure)); Object.keys(PH).forEach((id) => measure({ src: phSrc(id) })); TL_RAW.forEach((t) => t.c.forEach((c) => c.items.forEach(measure))); }, 0); // know every shape before it's needed
  // For full-screen places without a text column (memory player, ambient): a wide photo fills the screen; any other shape
  // sits whole in the middle, full height (or full width for a panorama), over a blurred copy of itself.
  function wholePhotoHtml(src) {
    const r = RATIO[src] || 16 / 9;
    if (shapeOf(r) === "wide") return null;
    const fw = Math.min(1920, 1080 * r), fh = fw / r;
    return '<div class="pf-blur" style="background-image:url(' + src + ')"></div><div class="pf-dim"></div>' +
      '<div class="pf-img" style="left:' + Math.round((1920 - fw) / 2) + "px;top:" + Math.round((1080 - fh) / 2) + "px;width:" + Math.round(fw) + "px;height:" + Math.round(fh) + "px;background-image:url(" + src + ')"></div>';
  }
  function setWholePhoto(el, src) { const h = wholePhotoHtml(src); el.innerHTML = h || ""; el.style.backgroundImage = h ? "none" : "url(" + src + ")"; }

  /* ================= Story pages (Ed's p13 "Portraits pair up to fill the screen") ================= */
  // Landscapes (16:9-ish) play full screen. Every other shape (portrait, square, 4:3, 3:2) follows the portrait rule (25 Nov):
  // next to each other they group into twos and threes (never one left over beside a group: 4 → 2 + 2); one on its own sits
  // centred over a blurred copy of itself; two sit side by side, whole; three fill the 16:9 frame. A panorama and a video
  // are always a page of their own (a video plays to the end).
  const isUprightItem = (it) => it.type === "photo" && ratioOf(it) < 1.6;
  function pagesOf(items) {
    const pages = []; let run = [];
    const flush = () => {
      let k = run.length, i = 0; const sizes = [];
      while (k > 0) { if (k === 4) { sizes.push(2, 2); k = 0; } else if (k >= 3) { sizes.push(3); k -= 3; } else { sizes.push(k); k = 0; } }
      sizes.forEach((n) => { pages.push({ items: run.slice(i, i + n) }); i += n; });
      run = [];
    };
    items.forEach((it) => { if (isUprightItem(it)) run.push(it); else { flush(); pages.push({ items: [it] }); } });
    flush();
    return pages;
  }
  // The frame for one portrait: inside x 1000–1824, y 56–1024, sized to the photo's own shape; cx = where it sits when centred.
  // 8 Dec (May): in the players (a moment, a story, a memory) one portrait is FULL HEIGHT and whole, against the right edge,
  // the caption on the left; while the caption is away it glides to the centre. (A square stops at 960 wide, clear of the text.)
  function frameBox(r, full) {
    if (full) { const fw = Math.min(960, 1080 * r), fh = fw / r, x = 1920 - fw, y = (1080 - fh) / 2, cx = Math.round((1920 - fw) / 2);
      return { cx, x, y, w: fw, h: fh, style: "left:" + Math.round(x) + "px;top:" + Math.round(y) + "px;width:" + Math.round(fw) + "px;height:" + Math.round(fh) + "px;--cx:" + cx + "px;" }; }
    const fw = Math.min(824, 968 * r), fh = fw / r, cx = Math.round((1920 - fw) / 2);
    return { cx, style: "left:" + Math.round(1000 + (824 - fw) / 2) + "px;top:" + Math.round(56 + (968 - fh) / 2) + "px;width:" + Math.round(fw) + "px;height:" + Math.round(fh) + "px;--cx:" + cx + "px;" };
  }
  const isTallPage = (pg) => pg && pg.items.length === 1 && shapeOf(ratioOf(pg.items[0])) === "tall";
  // The same layouts everywhere: behind the Home text, stories, memories, ambient (Ed's p13 + the one-portrait rule).
  function pageHtml(pg, o) {
    o = o || {};
    const its = pg.items, it = its[0], still = (x) => (x.type === "video" ? x.poster : x.src);
    if (its.length === 3) { // three: fill the 16:9 frame, a third each (cropped to fit)
      const gap = 8, w = Math.floor((1920 - gap * 2) / 3);
      return '<div class="pg-dark"></div>' + its.map((x, i) => '<div class="pg-panel" style="left:' + i * (w + gap) + "px;top:0;width:" + (i === 2 ? 1920 - 2 * (w + gap) : w) + "px;height:1080px;--d:" + i * 140 + "ms;background-image:url(" + still(x) + ')"></div>').join("");
    }
    if (its.length === 2) { // two: side by side, each whole at its own shape, as tall as fits; dark either side
      const gap = 12, ws = its.map((x) => 1080 * ratioOf(x)), s = Math.min(1, (1920 - gap) / (ws[0] + ws[1])), h = Math.round(1080 * s);
      let x = Math.round((1920 - (ws[0] + ws[1]) * s - gap) / 2);
      return '<div class="pg-dark"></div>' + its.map((p, i) => { const w = Math.round(ws[i] * s), html = '<div class="pg-panel" style="left:' + x + "px;top:" + Math.round((1080 - h) / 2) + "px;width:" + w + "px;height:" + h + "px;--d:" + i * 140 + "ms;background-image:url(" + still(p) + ')"></div>'; x += w + gap; return html; }).join("");
    }
    const vid = it.type === "video" ? '<video class="pg-vid" src="' + it.src + '" poster="' + it.poster + '" muted playsinline preload="auto"></video>' : "";
    const r = ratioOf(it), shape = shapeOf(r);
    if (shape === "wide") return '<div class="pg-full' + (vid ? "" : " kb-" + (o.alt ? "b" : "a")) + '" style="background-image:url(' + still(it) + ')">' + vid + "</div>";
    // One portrait (or square) on its own, photo or video — the same everywhere (26 Nov): framed on the right, the caption
    // on the left; when the caption fades the frame glides to the centre (.is-quiet → --cx), and back when it returns.
    if (shape === "tall" && !o.centred) { // (ambient asks for o.centred: there a portrait stays centred, as before)
      const f = frameBox(r, o.full);
      return '<div class="v-backdrop" style="background-image:url(' + still(it) + ')"></div><div class="v-dim-p"></div>' +
        '<div class="v-pframe' + (o.full ? " is-full" : "") + (vid ? " has-video" : "") + '" style="' + f.style + "background-image:url(" + still(it) + ')">' + (vid ? vid.replace('class="pg-vid"', 'class="pg-vid v-pvideo"') : "") + (o.count ? '<div class="v-count">' + o.count + "</div>" : "") + "</div>";
    }
    // a 4:3 / 3:2 photo or a panorama on its own: whole, centred over a blurred copy of itself
    const fw = Math.min(1920, 1080 * r), fh = fw / r;
    const left = (1920 - fw) / 2;
    return '<div class="pf-blur" style="background-image:url(' + still(it) + ')"></div><div class="pf-dim"></div>' +
      '<div class="pf-img pg-one" style="left:' + Math.round(left) + "px;top:" + Math.round((1080 - fh) / 2) + "px;width:" + Math.round(fw) + "px;height:" + Math.round(fh) + "px;background-image:url(" + still(it) + ')">' + vid + "</div>";
  }

  /* ================= Photo transitions (26 Nov: fixed, no setting) ================= */
  // How one photo page gives way to the next, behind the Home text and in the story player. Each moment has its own:
  //   Home, the story changes (you move along the timeline, or it moves on by itself) → Push, Zoom through and Doors
  //     take turns, so Home keeps feeling alive without looking random (never the same one twice in a row)
  //   in a story, you press Left/Right → Push, from the side you moved towards
  //   the next person's photos start in a shared story → Iris, a new voice opening up
  //   two or three photos arrive together → Blinds, the strips echo the panels
  //   the next photo from the same person → Fade, calm and continuous
  // None of them ever shows a photo's own edge against the screen: Push moves both photos together, Zoom only ever
  // grows, the rest reveal on top.
  const TX = { fade: 700, push: 950, zoom: 1000, doors: 1000, iris: 1100, blinds: 1100 };
  const txMs = (name) => TX[name] || 700;
  const STORY_TX = ["push", "zoom", "doors"];
  let storyTxTurn = -1;
  const txForStory = () => STORY_TX[(storyTxTurn = (storyTxTurn + 1) % STORY_TX.length)];
  function txForPage(prev, pg) {
    if (prev && prev.items[prev.items.length - 1].ci !== pg.items[0].ci) return "iris";
    return pg.items.length > 1 ? "blinds" : "fade";
  }
  function txClear(el) { if (!el) return; el.classList.remove("tx-in", "tx-out"); delete el.dataset.tx; }
  function txRun(inEl, outEl, dir, name) {
    name = name || "fade";
    [inEl, outEl].forEach((el) => { if (!el) return; txClear(el); el.dataset.tx = name; el.style.setProperty("--dir", dir < 0 ? -1 : 1); });
    void inEl.offsetWidth;
    inEl.classList.add("tx-in");
    if (outEl) outEl.classList.add("tx-out");
  }

  /* ================= Typewriter captions ================= */
  // Types the text in letter by letter. A hidden full copy holds the space, so lines never jump as the text grows.
  // Reduced motion → the whole text at once.
  const reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function typeInto(el, text, cps) {
    if (!el) return;
    clearInterval(el._tw);
    el.innerHTML = '<span class="tw-ghost"></span><span class="tw-t"></span>';
    el.firstChild.textContent = text;
    const t = el.lastChild;
    if (reduceMotion) { t.textContent = text; return; }
    const caret = document.createElement("i"); caret.className = "tw-caret";
    const t0 = performance.now();
    el.classList.remove("tw-done");
    el._tw = setInterval(() => {
      if (!el.isConnected) return clearInterval(el._tw);
      const n = Math.min(text.length, Math.floor(((performance.now() - t0) / 1000) * cps));
      t.textContent = text.slice(0, n); t.appendChild(caret);
      if (n >= text.length) { clearInterval(el._tw); el.classList.add("tw-done"); }
    }, 33);
  }
  // Home shows 2 lines of the caption at most (the whole caption plays in the story)
  const shortCap = (t, n) => { n = n || 96; if (t.length <= n) return t; const cut = t.slice(0, n); return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:—–-]\s*$/, "") + "…"; };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const avatarOf = (p) => PEOPLE[p].avatar || A("avatar-community.svg");
  const avStack = (ids) => '<div class="stack">' + ids.map((p) => '<img src="' + avatarOf(p) + '" alt="">').join("") + "</div>";
  const thisYear = THIS_MONTH.slice(0, 4);
  // The story text on Home (30 Nov, simpler): three lines that arrive one after another, so the eye takes one thing at a time —
  // the title, then one quiet line (who sent it, with their faces · when · where), then their words typed out (2 lines at most).
  // The "Shared story" pill and the photo count are gone from Home (two faces already say it's shared; the count is on the
  // story's title card). "New from Kate" stays, in pink, at the start of the quiet line.
  function storyCopy(s) {
    const from = storyFrom(s), care = s.fam === "community", nf = storyNewFrom(s);
    const when = [s.title ? storyDate(s, s.m.slice(0, 4) !== thisYear) : s.m.slice(0, 4) !== thisYear ? s.m.slice(0, 4) : "", s.place].filter(Boolean);
    const who = care ? TV.community : "From " + names(from);
    return '<div class="hero-title tl-title">' + storyTitle(s) + "</div>" +
      '<div class="tl-meta">' + (care ? '<div class="stack"><img src="' + A("avatar-community.svg") + '" alt=""></div>' : avStack(from)) +
      '<span class="sep">' + (nf ? '<b class="tl-new">New from ' + PEOPLE[nf].name + "</b>" + DOT : "") + [who].concat(when).join(DOT) + "</span></div>" +
      '<div class="hero-quote is-caption tw" data-text="' + esc(shortCap(tlParts(s)[0].cap)) + '"></div>';
  }
  function yearCopy(y, list) {
    const from = [...new Set(list.flatMap(storyFrom))].filter((p) => PEOPLE[p] && PEOPLE[p].avatar && !["activities", "priya"].includes(p));
    const shared = list.filter((x) => storyFrom(x).length > 1).length;
    return '<div class="hero-title tl-title tl-year">' + y + "</div>" +
      '<div class="tl-meta">' + avStack(from) + '<span class="sep">The ' + (isCare() ? "family’s" : "Johnsons’") + " year" + DOT + "from " + names(from) + "</span></div>" +
      '<div class="hero-quote is-caption tw" data-text="' + esc(list.length === 1 ? "1 story" + (shared ? ", shared by more than one of you." : ".") : list.length + " stories" + (shared ? ", " + shared + " of them shared by more than one of you." : ".")) + '"></div>';
  }

  /* ----- 7 Dec (client feedback): the title card → the first photo felt abrupt. Now a soft crossfade with a slight zoom ----- */
  // Every player you choose (a story, a memory, a moment; not Cinematic Mode): the card on screen (a title card, a month card,
  // a finished collage with Up next) fades out while growing 3 %, and what comes next fades in from 4 % larger, settling over
  // 1.4 s; the captions and controls come in just after. Low intensity: no slides, no flashes. handoff(p, prev) takes the
  // old layers (prev) and lays them over the new ones, fading.
  // 7 Dec, fixed: the fades are script animations on the new layers, run once (a class switched off afterwards restarted
  // the title's and caption's own fade-ins: a second fade and a flicker in the middle of the screen).
  const UI_LAYERS = ".v-info, .story-chip, .segs, .v-pctrls, .v-progress, .pl-title, .tl-monthcard";
  function easeIn(el, zoom, delay) { // fade in once; zoom: from 4 % larger (only on layers that don't move by themselves)
    if (!el || reduceMotion || !el.animate) return;
    el.animate(zoom ? [{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }] : [{ opacity: 0 }, { opacity: 1 }],
      { duration: zoom ? 1400 : 800, delay: delay || 0, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
  }
  function handoff(p, prev) {
    if (!prev || !prev.length || reduceMotion) return;
    // moving the old layers restarts their own CSS animations (a title's fade-in, the photo's slow zoom): note where each was
    // and put it back, or they blink out for a frame
    const was = prev.anims || [];
    const out = document.createElement("div"); out.className = "pl-handoff"; prev.forEach((n) => out.appendChild(n));
    [...p.children].forEach((n) => (n.matches(UI_LAYERS) ? easeIn(n, false, 600) : easeIn(n, n.id === "plPhotos")));
    p.appendChild(out);
    was.forEach(([el, list]) => el.getAnimations().forEach((a) => { const m = list.find((x) => x[0] === a.animationName); if (m && m[1] != null) a.currentTime = m[1]; }));
    out.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.03)" }], { duration: 1100, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => out.remove();
  }
  const phaseChange = (scr, p, phase) => {
    const prev = scr.lastPhase && phase !== scr.lastPhase && p.children.length ? [...p.children] : null; scr.lastPhase = phase;
    if (prev) prev.anims = prev.flatMap((n) => [n, ...n.querySelectorAll("*")]).map((el) => [el, el.getAnimations ? el.getAnimations().map((a) => [a.animationName, a.currentTime]) : []]).filter((x) => x[1].length); // where their own animations are now (read while still on screen)
    return prev;
  };

  /* ================= Moment viewer ================= */
  const V = { list: [], mi: 0, pi: 0, t: 0, paused: false, from: null };
  const PHOTO_SECONDS = 6;
  // Time to read a caption at a relaxed pace (about 130 words a minute, for older eyes across the room), plus a moment to look up.
  const readSecs = (t) => ((t || "").trim() ? t.trim().split(/\s+/).length / 2.2 + 2 : 0);
  function openViewer(list, mi, from, pi) { V.list = list.slice(); V.mi = mi; V.pi = pi || 0; V.t = 0; V.paused = false; V.done = false; V.from = from || null; go("viewer/" + list[mi]); }
  S.viewer = {
    html() { return '<div class="scr viewer" id="viewer"></div>'; },
    mount(arg) {
      if (!V.list.length || V.list[V.mi] !== arg) { let ids = momentRows().recent.items.map((x) => x.id).filter((id) => !MOMENTS[id].bulk); if (!ids.includes(arg) && MOMENTS[arg]) ids = [arg]; /* a moment that isn't in Recent (e.g. last Christmas) plays on its own */ V.list = ids; V.mi = Math.max(0, ids.indexOf(arg)); V.pi = 0; V.t = 0; V.paused = false; V.from = { route: "home", key: "home" }; }
      this.paint(); this.wake(this.readMs());
      easeIn($("#viewer", stage), true); // 7 Dec: the first photo eases in (once)
      let last = performance.now();
      this.tick = setInterval(() => {
        const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
        if (V.paused || V.done) return; // played to the end: it holds there (the memory wall comes after 2 minutes)
        const item = this.item();
        if (item.type === "video") { const el = $("#vid", stage); if (el) { V.t = Math.min(1, el.currentTime / this.vidDur()); this.progress(); } return; }
        if (document.hidden) return;
        V.t += dt / this.photoSecs(); if (V.t >= 1) this.step(1, true); else this.progress();
      }, 100);
    },
    unmount() { clearInterval(this.tick); clearTimeout(this.quietT); },
    moment() { return MOMENTS[V.list[V.mi]]; },
    // A long caption gets the time to be read: the moment's photos share its reading time (never less than 6 s each),
    // and the caption stays on screen at least that long before the controls fade.
    photoSecs() { const m = this.moment(); return Math.max(PHOTO_SECONDS, readSecs(m.caption) / m.items.length); },
    readMs() { return Math.max(4000, readSecs(this.moment().caption) * 1000); },
    item() { return this.moment().items[V.pi]; },
    // Clip length from the file when the browser knows it, otherwise the length in the data
    vidDur() { const el = $("#vid", stage), d = el && el.duration; return d && isFinite(d) ? d : this.item().dur; },
    paint() {
      const m = this.moment(), it = this.item(), who = PEOPLE[m.by];
      m.isNew = false;
      const n = m.items.length, vid = it.type === "video";
      const count = n > 1 ? (V.pi + 1) + " / " + n : vid ? "Video" + DOT + (V.mi + 1) + " of " + V.list.length : (V.mi + 1) + " / " + V.list.length;
      const meta = FAMILY_OF(m) + DOT + (it.date || m.date) + (n > 1 ? DOT + (vid ? "Video " : "Photo ") + (V.pi + 1) + " of " + n : vid ? DOT + "Video" : "");
      const still = vid ? it.poster : it.src;
      const media = (cls) => vid ? '<video class="' + cls + '" id="vid" src="' + it.src + '" poster="' + it.poster + '" muted playsinline autoplay preload="auto"></video>' : "";
      const timeRow = '<div class="v-time"><span class="t-small" id="tcur">0:00</span><div class="track"><i id="bar"></i><em id="head"></em></div><span class="t-small muted-2" id="tdur">' + mmss(it.dur) + "</span></div>";
      const ctrls = '<div class="ctrls"><div class="ring" data-f data-act="prev"><img src="' + A("icon-chev-left-39.svg") + '" alt="Previous"></div>' +
        '<div class="ring" data-f data-act="pause" id="pp"><img src="' + A(V.paused ? "icon-play-39.svg" : "icon-pause.svg") + '" alt=""></div>' +
        '<div class="ring" data-f data-act="next"><img src="' + A("icon-chev-right-39.svg") + '" alt="Next"></div></div>';
      const from = '<div class="v-from"><img src="' + who.avatar + '" alt=""><div><div class="t-title">' + who.name + '</div><div class="meta t-body">' + meta + "</div></div></div>";
      if (!vid && !RATIO[it.src]) measure(it).then(() => { if (current === "viewer" && this.item() === it && RATIO[it.src]) this.paint(); }); // first time only
      const r = ratioOf(it), shape = shapeOf(r);
      let mediaH, uiH;
      if (shape === "tall") {
        // One portrait: framed on the right (the same frame as stories, memories and ambient); centred while the caption is away
        const box = frameBox(r, true).style;
        mediaH = '<div class="v-backdrop" style="background-image:url(' + still + ')"></div><div class="v-dim-p"></div>' +
          '<div class="v-pframe is-full' + (vid ? " has-video" : "") + '" style="' + box + "background-image:url(" + still + ')">' + media("v-pvideo") + '<div class="v-count">' + count + "</div></div>";
        uiH = '<div class="v-ptext">' + from + '<div class="v-caption t-body' + (m.caption.length > 260 ? " is-long" : "") + '">' + m.caption + "</div></div>" +
          '<div class="v-pctrls">' + ctrls + "</div>" + (vid ? timeRow : '<div class="v-progress v-p-progress"><i id="bar"></i></div>');
      } else {
        let pic;
        if (shape === "wide") pic = vid ? media("v-photo v-video") : '<div class="v-photo" style="background-image:url(' + it.src + ')"></div>';
        else { // std or pano: the whole photo, with its own blurred copy filling the rest of the screen
          const fw = shape === "std" ? 1080 * r : 1920, fh = fw / r, top = shape === "std" ? 0 : Math.max(60, (760 - fh) / 2);
          pic = '<div class="v-backdrop" style="background-image:url(' + still + ')"></div><div class="v-dim-p"></div>' +
            '<div class="v-fit" style="left:' + Math.round((1920 - fw) / 2) + "px;top:" + Math.round(top) + "px;width:" + Math.round(fw) + "px;height:" + Math.round(fh) + "px;background-image:url(" + still + ')">' + media("v-fitvideo") + "</div>";
        }
        mediaH = pic;
        uiH = '<div class="v-scrim-b"></div><div class="v-scrim-t"></div><div class="v-count">' + count + "</div>" +
          '<div class="v-info"><div>' + from + '<div class="v-caption t-body' + (m.caption.length > 260 ? " is-long" : "") + '">' + m.caption + "</div></div></div>" + '<div class="v-pctrls">' + ctrls + "</div>" +
          (vid ? timeRow : '<div class="v-progress"><i id="bar"></i></div>');
      }
      const v = $("#viewer", stage);
      if (!$("#vMedia", v)) v.innerHTML = '<div id="vMedia"></div><div id="vUI"></div>';
      const wrap = $("#vMedia", v), key = V.list[V.mi] + ":" + V.pi, old = $(".pl-page.is-front", wrap);
      if (old && this.lastKey === key) old.innerHTML = mediaH; // the same photo again (its shape just got measured): no transition
      else {
        // The photo changes with a transition: you pressed Left/Right → Push; on to the next moment → Push, Zoom through
        // and Doors take turns; the next photo in the same moment (same person) → Fade.
        if (old) { $$("video", old).forEach((x) => { x.pause(); x.removeAttribute("id"); }); old.classList.remove("is-front"); }
        const d = document.createElement("div");
        d.className = "pl-page is-front"; d.innerHTML = mediaH;
        wrap.appendChild(d);
        while (wrap.children.length > 2) wrap.firstChild.remove();
        if (old) txRun(d, old, V.dir || 1, V.manual ? "push" : V.mi !== this.lastMi ? txForStory() : "fade");
      }
      this.lastKey = key; this.lastMi = V.mi;
      $("#vUI", v).innerHTML = uiH;
      v.dataset.shape = shape;
      const el = $("#vid", v);
      if (el) {
        el.addEventListener("ended", () => { if ($("#vid", stage) === el) this.step(1, true); }); // the clip finished → next item
        el.addEventListener("loadedmetadata", () => { const d = el.duration; if (d && isFinite(d)) { const t = $("#tdur", stage); if (t) t.textContent = mmss(d); } });
        if (V.paused) el.pause(); else { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
      }
      focused = null;
      setFocus($(this.lastCtrl ? '[data-act="' + this.lastCtrl + '"]' : "#pp", v) || $("#pp", v));
      this.progress();
    },
    progress() {
      const bar = $("#bar", stage); if (!bar) return;
      const m = this.moment(), it = this.item();
      if (it.type === "video") { bar.style.width = V.t * 100 + "%"; $("#head", stage).style.left = V.t * 100 + "%"; $("#tcur", stage).textContent = mmss(V.t * this.vidDur()); }
      else bar.style.width = ((V.pi + V.t) / m.items.length) * 100 + "%";
    },
    step(d, auto) {
      const m = this.moment(), mi0 = V.mi;
      V.t = 0; V.dir = d > 0 ? 1 : -1; V.manual = !auto;
      if (d > 0) {
        if (V.pi < m.items.length - 1) V.pi++;
        else if (V.mi < V.list.length - 1) { V.mi++; V.pi = 0; }
        else if (auto) { V.done = true; return; } // 7 Dec: it holds on its last photo; 2 minutes later, that upload's memory wall
        else return this.exit();
      } else {
        if (V.pi > 0) V.pi--;
        else if (V.mi > 0) { V.mi--; V.pi = 0; }
      }
      if (!auto) { V.paused = false; V.done = false; }
      const quiet = $("#viewer", stage).classList.contains("is-quiet");
      this.paint();
      if (V.mi !== mi0) this.wake(this.readMs()); // a new moment: show who sent it and the whole caption, long enough to read
      else if (!auto) this.wake(); else if (quiet) $("#viewer", stage).classList.add("is-quiet");
    },
    togglePause() {
      V.paused = !V.paused;
      const pp = $("#pp img", stage); if (pp) pp.src = A(V.paused ? "icon-play-39.svg" : "icon-pause.svg");
      const el = $("#vid", stage); if (el) { if (V.paused) el.pause(); else { const p = el.play(); if (p && p.catch) p.catch(() => {}); } }
      if (this.item().type === "video" && V.paused) {
        const r = document.createElement("div"); r.className = "big-ring"; r.innerHTML = '<img src="' + A("icon-play-77.svg") + '" alt="">';
        $("#viewer", stage).appendChild(r); setTimeout(() => r.remove(), 1000);
      }
      this.wake();
    },
    wake(ms) {
      const v = $("#viewer", stage); if (!v) return;
      v.classList.remove("is-quiet");
      clearTimeout(this.quietT);
      this.quietT = setTimeout(() => { if (!V.paused) v.classList.add("is-quiet"); else this.wake(); }, ms || 4000);
    },
    exit() {
      const f = V.from || { route: "home", key: "home" };
      const m = this.moment();
      const st = lstate(f.key);
      st.focusId = m.bulk ? "ph:" + V.pi : f.focusId && f.focusId.startsWith("mo:") ? "mo:" + V.list[V.mi] : f.focusId;
      go(f.route);
    },
    act(a) { this.lastCtrl = a; if (a === "prev") this.step(-1); else if (a === "next") this.step(1); else if (a === "pause") this.togglePause(); },
    key(k) {
      const v = $("#viewer", stage), quiet = v && v.classList.contains("is-quiet");
      if (k === "back") { this.exit(); return true; }
      if (k === "left" || k === "right") {
        const a = k === "left" ? "prev" : "next"; this.lastCtrl = a;
        press($('[data-act="' + a + '"]', stage));
        return true;
      }
      if (k === "ok") { if (quiet) { this.wake(); return true; } if (focused) press(focused); return true; }
      if (k === "up" || k === "down") { this.wake(); return true; }
    },
  };

  /* ================= Memory player (a memory plays as prints on a table) ================= */
  // 1 Dec: Memory channels (non-stop, Left/Right changed channel) were removed; May chose Live instead.
  const PL = { id: null, queue: [], from: null, i: 0, t: 0, phase: "title", paused: false };
  const SECS = 3.6, TITLE_SECS = 2.8, NEXT_SECS = 5;
  function playMemory(id, queue, from) { PL.id = id; PL.queue = queue && queue.length ? queue : [id]; PL.from = from || { route: "home", key: "home" }; lstate(PL.from.key).focusId = "me:" + id; go("play/" + id); }
  function chapterOf(m, i) {
    if (!m.chapters) return null;
    const months = [...new Set(m.photos.map((p) => PH[p].m))];
    const mo = PH[m.photos[i]].m, inMonth = m.photos.filter((p) => PH[p].m === mo);
    return { months, idx: months.indexOf(mo), label: monthLabel(mo), pos: inMonth.indexOf(m.photos[i]) + 1, n: inMonth.length };
  }

  // 3 Dec (May): a memory plays exactly like a story and Play the timeline, by the one option (playScript): its photos become
  // items, each knowing which photo it is (p), for the chip and the caption. (Its own rule, a new photo each month and every
  // 5th photo, is gone: with Prints it hardly showed any prints.)
  const memItems = (photos) => photos.map((id, p) => ({ type: "photo", src: phSrc(id), o: PH[id].o || "l", p }));
  S.play = {
    html() { return '<div class="scr player" id="player"></div>'; },
    mount(arg) {
      if (!MEM[arg]) return go("home"); PL.id = arg; if (!PL.queue.includes(arg)) { PL.queue = newestMems(); PL.from = { route: "home", key: "home" }; } PL.phase = "title";
      PL.i = 0; PL.t = 0; PL.paused = false; PL.elapsed = 0;
      PL.shots = playScript(memItems(this.photos()));
      this.build();
      let last = performance.now();
      this.tick = setInterval(() => { // real elapsed time, so slow TV hardware keeps the same pace
        const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
        if (!PL.paused && !document.hidden) this.advance(dt);
      }, 100);
    },
    unmount() { clearInterval(this.tick); clearTimeout(this.quietT); },
    photos() { return MEM[PL.id].photos; },
    advance(dt) {
      PL.elapsed += dt;
      if (PL.phase === "title") { if (PL.elapsed > TITLE_SECS) { PL.phase = "play"; PL.elapsed = 0; this.build(); } return; }
      if (PL.phase === "next") { if (PL.elapsed > NEXT_SECS) this.playNext(); return; }
      if (PL.phase === "done") return;
      PL.t += dt / this.shotSecs();
      if (PL.t >= 1) this.step(1, true); else this.progress();
    },
    count() { return PL.shots.length; },
    shotSecs() { const sh = PL.shots[PL.i], k = sh.kind; return (shotTime(PL.shots, PL.i) || { hero: 5, print: 3.8, collage: 3.5 }[k] || SECS) * PACE(); }, // 7 Dec: as a story
    photoAt() { return PL.shots[PL.i].p; }, // which photo the chip and caption talk about
    // Whole player redraw (on start, after the title card, on the next memory).
    build() {
      const p = $("#player", stage); if (!p) return;
      p.classList.add("is-prints"); // its title card fades in over a blurred first photo, like a story's
      const photos = this.photos(), m = MEM[PL.id], prev = phaseChange(this, p, PL.phase + PL.id);
      if (PL.phase === "title") {
        p.innerHTML = '<div class="pl-photo kb kb-a" style="background-image:url(' + phSrc(photos[0]) + ')"></div><div class="pl-title-dim"></div>' +
          '<div class="pl-title">' + kindChip(m) + "<h1>" + m.title + "</h1><p>" + [whenOf(m), photos.length + " photos", m.from.length ? "from " + names(m.from) : ""].filter(Boolean).join(DOT) + "</p></div>";
        handoff(p, prev); return;
      }
      const ctrls = '<div class="ctrls"><div class="ring" data-f data-act="prev"><img src="' + A("icon-chev-left-39.svg") + '" alt="Previous"></div>' +
        '<div class="ring" data-f data-act="pause" id="pp"><img src="' + A("icon-pause.svg") + '" alt=""></div>' +
        '<div class="ring" data-f data-act="next"><img src="' + A("icon-chev-right-39.svg") + '" alt="Next"></div></div>';
      const avatars = m.kind === "person" ? '<span class="face sm" style="' + faceStyle(m.person) + '"></span>' : '<div class="stack">' + m.from.map((f) => '<img src="' + (PEOPLE[f].avatar || "") + '" alt="">').join("") + "</div>";
      p.innerHTML = '<div id="plPhotos"></div><div class="v-scrim-b"></div><div class="v-scrim-t"></div>' +
        '<div class="story-chip" id="storyChip"></div><div class="segs" id="segs"></div>' +
        '<div class="v-info"><div><div class="v-from">' + avatars + '<div><div class="t-title">' + m.title + '</div><div class="meta t-body" id="plMeta"></div></div></div>' +
        '<div class="v-caption t-body" id="plCap"></div></div></div>' + '<div class="v-pctrls">' + ctrls + "</div>" + '<div class="v-progress"><i id="bar"></i></div>';
      focused = null; setFocus($("#pp", p));
      handoff(p, prev); // the title card fades out over the first photo
      this.show(true);
      this.wake();
    },
    show(first) {
      const photos = this.photos(), at = this.photoAt();
      if (!$("#plPhotos", stage)) return;
      drawShot({ shots: PL.shots, pi: PL.i, dir: PL.dir, paused: PL.paused, title: MEM[PL.id].title, sub: this.photos().length + " photos" + (MEM[PL.id].from.length ? DOT + "From " + names(MEM[PL.id].from) : "") }, first, () => this.step(1, true));
      this.chrome(photos, at, PH[photos[at]]);
    },
    // The chip, the segments and the caption for the photo on screen
    chrome(photos, at, ph) {
      const m = MEM[PL.id], ch = chapterOf(m, at), collage = PL.shots[PL.i].kind === "collage" || PL.shots[PL.i].kind === "board";
      $("#storyChip", stage).innerHTML = '<b>' + m.label + '</b><span class="sep">' +
        (collage ? photos.length + " photos" : ch ? ch.label + DOT + ch.pos + " of " + ch.n + " this month" : "Photo " + (at + 1) + " of " + photos.length) + "</span>";
      const segN = ch ? ch.months.length : Math.min(photos.length, 12);
      const segOn = ch ? ch.idx : Math.min(at, 11);
      $("#segs", stage).innerHTML = photos.length > 12 && !ch ? "" : Array.from({ length: segN }, (_, i) => '<i class="' + (i < segOn ? "done" : i === segOn ? "on" : "") + '"><b></b></i>').join("");
      $("#plMeta", stage).textContent = [m.label, whenOf(m), m.from.length ? "from " + names(m.from) : ""].filter(Boolean).join(DOT);
      $("#plCap", stage).textContent = collage ? whenOf(m) : ph.date + (ph.place ? " — " + ph.place : "");
      this.progress();
    },
    progress() {
      const n = this.count(), bar = $("#bar", stage);
      if (bar) bar.style.width = ((PL.i + PL.t) / n) * 100 + "%";
      const seg = $("#segs i.on b", stage);
      if (seg) { const ch = chapterOf(MEM[PL.id], this.photoAt()); seg.style.width = (ch ? ((ch.pos - 1 + PL.t) / ch.n) * 100 : PL.t * 100) + "%"; }
    },
    step(d, auto) {
      if (PL.phase !== "play") return;
      const n = this.count();
      PL.t = 0;
      PL.dir = d > 0 ? 1 : -1;
      if (d > 0) {
        if (PL.i < n - 1) PL.i++;
        else return this.upNext(auto);
      } else if (PL.i > 0) PL.i--;
      if (!auto) PL.paused = false;
      this.show();
      if (!auto) this.wake();
    },
    upNext(auto) {
      const q = PL.queue.filter(visibleMem), next = q[q.indexOf(PL.id) + 1];
      if (!next && auto) { PL.phase = "done"; return; } // nothing up next, nobody pressing: it holds on its collage; 2 minutes later, that memory's wall
      if (!next) return this.exit();
      PL.phase = "next"; PL.elapsed = 0; PL.nextId = next;
      const n = MEM[next], p = $("#player", stage);
      const card = document.createElement("div");
      card.className = "upnext";
      card.innerHTML = '<p class="t-small muted">Up next</p><div class="un-row"><div class="un-thumb" style="background-image:url(' + phSrc(n.photos[0]) + ')"></div><div>' + kindChip(n) + "<b>" + n.title + "</b><span>" + memSub(n).join(DOT) + "</span></div></div>" +
        '<p class="t-small muted">Plays in 5 s' + DOT + "OK to play now" + DOT + "Back to stop</p><div class=\"drain is-run\"></div>";
      p.classList.remove("is-quiet");
      p.appendChild(card);
    },
    playNext() { PL.id = PL.nextId; PL.i = 0; PL.t = 0; PL.phase = "title"; PL.elapsed = 0; PL.shots = playScript(memItems(this.photos())); lstate(PL.from.key).focusId = "me:" + PL.id; history.replaceState(null, "", "#play/" + PL.id); this.build(); },
    togglePause() { PL.paused = !PL.paused; const pp = $("#pp img", stage); if (pp) pp.src = A(PL.paused ? "icon-play-39.svg" : "icon-pause.svg"); $$(".pl-photo", stage).forEach((e) => (e.style.animationPlayState = PL.paused ? "paused" : "running")); $$(".pl-page", stage).forEach((e) => e.classList.toggle("is-paused", PL.paused)); this.wake(); },
    wake() {
      const p = $("#player", stage); if (!p) return;
      p.classList.remove("is-quiet"); clearTimeout(this.quietT);
      this.quietT = setTimeout(() => { if (!PL.paused && PL.phase === "play") p.classList.add("is-quiet"); }, 4000);
    },
    exit() { go(PL.from.route); },
    act(a) {
      if (a === "prev") this.step(-1); else if (a === "next") this.step(1); else if (a === "pause" && PL.phase === "play") this.togglePause();
    },
    key(k) {
      if (k === "back") { this.exit(); return true; }
      if (PL.phase === "title") { if (k === "ok") { PL.phase = "play"; PL.elapsed = 0; this.build(); } return true; }
      if (PL.phase === "next") { if (k === "ok") this.playNext(); return true; }
      const quiet = $("#player", stage).classList.contains("is-quiet");
      if (k === "left" || k === "right") {
        const a = k === "left" ? "prev" : "next";
        press($('[data-act="' + a + '"]', stage));
        return true;
      }
      if (k === "ok") { if (quiet) { this.wake(); return true; } this.togglePause(); return true; }
      if (k === "up" || k === "down") { this.wake(); return true; }
    },
  };

  /* ================= Story player (Timeline Home: Watch / Play the timeline) ================= */
  // Title card → pages (Ed's p13 layouts) → Up next. Each person's caption types out when their photos come up.
  // "all" = Play the timeline: every story, oldest to newest; a month card bridges stories when the month changes.
  const SP = { list: [], si: 0, pages: [], pi: 0, t: 0, phase: "title", elapsed: 0, paused: false, from: null, mode: "one", capCi: -1 };
  // Prints on a table (29 Nov, an option from the client's deck): the first photo full screen with a slow drift; each next photo
  // slides in as a print landing over the last (the photo underneath dims); a video plays full screen to its end; then every
  // photo settles into one collage, and the story fades. Inside a story things slide; a fade always means a new story.
  function shotsOf(items) {
    const shots = []; let base = null;
    items.forEach((it) => {
      if (it.type === "video") { shots.push({ kind: "video", it, p: it.p }); base = null; return; }
      if (!base) { base = it; shots.push({ kind: "hero", it, p: it.p }); return; }
      shots.push({ kind: "print", it, base, p: it.p });
    });
    if (items.length > 1) shots.push({ kind: "collage", items: items.slice(0, 6), p: items.length - 1 });
    return shots;
  }
  // 3 Dec: how a story plays is a SCRIPT (Peter, and the Stories deck, slides 8–9): a list of scenes the TV draws in order. In
  // the real app the AI writes each story's script from what is in the photos (the order, which scenes, the pace); the TV only
  // follows it. The scenes it can choose from:
  //   title  · when, where and who, over the first photo (3 s)
  //   full   · one photo or video full screen with a slow drift. PORTRAITS in a row gather (3 Dec, May): the first comes in
  //            alone, centred; at the next step it moves a little left and the next portrait slides in beside it; then a third
  //            (three at most, so seven in a row play 3, 3, 1). Every photo is its own step (its own line at the top, its own
  //            caption and time). A portrait on its own between landscapes plays alone. When the photo, or the gathered
  //            portraits, are done, they zoom out together into their places in the collage (Ed, 3 Dec).
  //   board  · the collage: every photo in a layout that fills the screen (mixed sizes, like the memory wall), each in a place
  //            fixed from the start, so nothing reshuffles; it holds at the end with the story's title. Nine photos at most.
  //   hero / print / collage · the earlier prints on a table (the "Prints" option), one more style the script can use.
  // A slide means the same story; a fade means a new one.
  const isPortrait = (x) => x.type === "photo" && ratioOf(x) < 0.95;
  function intoShots(items) {
    const shots = [], slotted = items.slice(0, 9); let run = [], gid = 0;
    const slotsOf = (its) => its.map((x) => slotted.indexOf(x));
    const flush = () => { while (run.length) { const grp = run.splice(0, 3), g = ++gid; grp.forEach((x, k) => shots.push({ kind: "full", items: grp.slice(0, k + 1), it: x, group: g, slots: slotsOf(grp.slice(0, k + 1)), p: x.p })); } };
    items.forEach((x) => { if (isPortrait(x)) run.push(x); else { flush(); shots.push({ kind: "full", items: [x], it: x, slots: slotsOf([x]), p: x.p }); } });
    flush();
    if (items.length > 1) shots.push({ kind: "board", items: slotted, p: items.length - 1 });
    return shots;
  }
  // 3 Dec (May): ONE option decides how everything you choose to watch plays: a story, Play the timeline (and Watch while you
  // wait), a memory, and whatever Up next plays after it. A single moment (one upload) keeps its own slideshow.
  //   prints · the first photo comes in full screen; the second, third… land as prints over it; a collage at the end
  //   into   · each photo full screen, then zooms out into its place in a collage that fills the screen; it holds at the end
  const playScript = (items) => (TLV.play === "prints" ? shotsOf(items) : intoShots(items));
  // The collage's places (8 Dec, May: "a real collage", free, up and down; not a row of photos side by side). Columns in
  // the story's order, each holding one, two or three photos stacked; columns of two or three split unevenly and alternate
  // (58/42, then 42/58), so the seams go up and down like a collage on a fridge. Every layout that fits is tried and the one
  // that cuts the least off the photos wins (most phone photos are portrait); with 3 or more photos at least one column stacks,
  // and a layout mixing columns of different sizes gets a small bonus. Fills the screen exactly: 12 px gaps, rounded corners.
  function boardRects(items) {
    const n = items.length, gap = 12, H = 1080 - gap * 2, rs = items.map(ratioOf), SPLIT = { 1: [[1]], 2: [[0.58, 0.42], [0.42, 0.58]], 3: [[0.38, 0.28, 0.34], [0.3, 0.4, 0.3]] };
    const plans = [], gen = (left, acc) => { if (!left) { plans.push(acc); return; } if (acc.length >= 5) return; for (let k = 1; k <= Math.min(3, left); k++) gen(left - k, acc.concat(k)); };
    gen(n, []);
    let best = null;
    plans.forEach((plan) => {
      if (n >= 3 && plan.every((k) => k === 1)) return; // never just a row of photos side by side
      if (n >= 4 && plan.length < 2) return;
      let i = 0, alt = 0;
      const cols = plan.map((k) => { const ids = [...Array(k).keys()].map((j) => i + j); i += k; const sp = SPLIT[k][k > 1 ? alt++ % 2 : 0], hs = sp.map((f) => f * (H - gap * (k - 1)));
        return { ids, hs, w: ids.reduce((sum, id, j) => sum + rs[id] * hs[j], 0) / k }; });
      const kx = (1920 - gap * (cols.length + 1)) / cols.reduce((sum, col) => sum + col.w, 0), rects = []; let x = gap, score = 0;
      cols.forEach((col, ci) => {
        const w = ci === cols.length - 1 ? 1920 - gap - x : Math.round(col.w * kx); let y = gap;
        col.ids.forEach((id, j) => { const h = j === col.ids.length - 1 ? 1080 - gap - y : Math.round(col.hs[j]); rects[id] = { x, y, w, h }; const ar = w / h; score += Math.min(ar / rs[id], rs[id] / ar); y += h + gap; });
        x += w + gap;
      });
      const small = Math.min(...rects.map((r) => (r.w * r.h) / (1920 * 1080))); // no photo shrunk to a stamp
      const same = plan.slice(1).filter((k, j) => k === plan[j]).length; // neighbouring columns alike read as a row: alternate
      score = score / n + (new Set(plan).size > 1 ? 0.04 : 0) - 3 * Math.max(0, 0.07 - small) - 0.03 * same;
      if (!best || score > best.score) best = { rects, score };
    });
    return best.rects;
  }
  // Portraits gathered on screen (3 Dec, May: "full like this"). One: whole, full height, centred over a dark blurred copy of
  // itself. Two or three: they fill the screen edge to edge, halves or thirds, full height, a thin dark line between (each
  // cropped a little to fit). Rects on the 1920 × 1080 stage.
  // 8 Dec (May): one → full height against the right edge, the caption on the left (it glides to the centre while the
  // caption is away, .is-solo); two → both whole, side by side, centred (they no longer move with the caption); three → fill
  // the screen, a third each.
  function groupRects(its) {
    const n = its.length, gap = 8;
    if (n === 1) { const b = frameBox(ratioOf(its[0]), true); return [{ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h), cx: b.cx }]; }
    if (n === 2) {
      const ws = its.map((x) => 1080 * ratioOf(x)), s = Math.min(1, (1920 - 12) / (ws[0] + ws[1])), h = Math.round(1080 * s);
      let x = (1920 - (ws[0] + ws[1]) * s - 12) / 2;
      return ws.map((w0) => { const r = { x: Math.round(x), y: Math.round((1080 - h) / 2), w: Math.round(w0 * s), h }; x += w0 * s + 12; return r; });
    }
    const w = (1920 - gap * (n - 1)) / n;
    return its.map((_, i) => ({ x: Math.round(i * (w + gap)), y: 0, w: Math.round(w), h: 1080 }));
  }
  const placeAt = (el, r) => { el.style.left = r.x + "px"; el.style.top = r.y + "px"; el.style.width = r.w + "px"; el.style.height = r.h + "px"; };
  function groupLayerHtml(its) {
    return '<div class="cg-gblur" style="background-image:url(' + stillOf(its[0]) + ')"></div>' +
      groupRects(its).map((r, i) => '<div class="cg-panel' + (its.length === 1 ? " is-solo" : "") + '" style="left:' + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h + "px;" + (r.cx != null ? "--cx:" + r.cx + "px;" : "") + "background-image:url(" + stillOf(its[i]) + ')"></div>').join("");
  }
  // Full screen, then into the collage. st = { shots, pi, dir, paused, title, sub }; onVideoEnd moves on when a clip ends.
  function drawInto(st, first, onVideoEnd) {
    const wrap = $("#plPhotos", stage), sh = st.shots[st.pi], back = !first && st.dir < 0;
    const tok = String(+(wrap.dataset.tok || 0) + 1); wrap.dataset.tok = tok; // a photo that comes in late (after a skip) checks it is still the current one
    const last = st.shots[st.shots.length - 1], board = last.kind === "board" ? last : null, rects = board ? boardRects(board.items) : [];
    $$("video", wrap).forEach((v) => v.pause());
    let b = $(".cg-board", wrap);
    if (!b) {
      b = document.createElement("div"); b.className = "cg-board";
      b.innerHTML = (board ? board.items.map((x, k) => { const r = rects[k]; return '<i style="left:' + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h + "px;background-image:url(" + stillOf(x) + ')"></i>'; }).join("") : "") +
        '<div class="cg-title"><b>' + esc(st.title || "") + "</b>" + (st.sub ? '<span class="sep">' + esc(st.sub) + "</span>" : "") + "</div>";
      wrap.appendChild(b);
    }
    const fulls = $$(".cg-full", wrap); fulls.slice(0, -1).forEach((e) => e.remove()); // only the newest full photo zooms out
    const tiles = $$("i", b), old = fulls[fulls.length - 1], prev = st.shots[st.pi - 1];
    const sameGroup = !!(sh.group && prev && prev.group === sh.group);
    // the next portrait of the same group: the ones on screen make room, it slides in beside them (no zoom yet)
    if (old && !first && !back && sameGroup && old.classList.contains("cg-group")) {
      const rs = groupRects(sh.items), panels = $$(".cg-panel", old);
      panels.forEach((p, i) => { if (p.classList.contains("is-solo")) { p.style.left = getComputedStyle(p).left; p.classList.remove("is-solo"); void p.offsetWidth; } placeAt(p, rs[i]); }); // from wherever it is now (right, or centred)
      const np = document.createElement("div"); np.className = "cg-panel"; np.style.backgroundImage = "url(" + stillOf(sh.it) + ")";
      placeAt(np, Object.assign({}, rs[rs.length - 1], { x: 1960 })); old.appendChild(np); void np.offsetWidth; placeAt(np, rs[rs.length - 1]);
      return;
    }
    const zoom = old && !back && !first && prev && prev.kind === "full" && !sameGroup;
    // tiles already in the collage: every photo shown before, except the group still on screen
    const done = new Set(); st.shots.slice(0, st.pi).forEach((x) => { if (!(sh.group && x.group === sh.group)) (x.slots || []).forEach((k) => k >= 0 && done.add(k)); });
    // 7 Dec (May): the collage stays hidden while the photos play; only the photo just shown shrinks towards its place (and
    // goes once the next has slid over it). Earlier tiles no longer peek round the edges during a slide. The whole collage
    // appears at the end (the board).
    tiles.forEach((t) => { t.style.transition = "none"; t.style.transform = ""; t.classList.remove("is-in"); });
    requestAnimationFrame(() => tiles.forEach((t) => (t.style.transition = "")));
    // 3 Dec (May): the photo (or the gathered portraits) just shown shrinks into its place while, at the same moment, the next
    // one slides in full screen from the right (a slide = the same story); it passes over them. Going back slides from the left.
    if (zoom) {
      const from = prev.group ? groupRects(prev.items) : null; // where each photo is on screen now
      const plq = $("#player", stage); if (from && from.length === 1 && plq && plq.classList.contains("is-quiet")) from[0].x = from[0].cx; // a lone portrait gliding centred
      prev.slots.forEach((k, i) => {
        const t = tiles[k], r = rects[k]; if (!t || k < 0) return;
        const pr = from ? from[i] : { x: 0, y: 0, w: 1920, h: 1080 }, s = Math.max(pr.w / r.w, pr.h / r.h);
        t.style.transition = "none"; t.style.zIndex = 1; // under the photo sliding in
        t.style.transform = "translate(" + Math.round(pr.x + pr.w / 2 - (r.x + r.w / 2)) + "px," + Math.round(pr.y + pr.h / 2 - (r.y + r.h / 2)) + "px) scale(" + s.toFixed(3) + ")";
        t.classList.add("is-in"); void t.offsetWidth;
        t.style.transition = ""; t.style.transform = ""; setTimeout(() => { t.style.zIndex = ""; if (!b.classList.contains("is-all")) t.classList.remove("is-in"); }, 1000);
      });
      old.classList.add("cg-out"); setTimeout(() => old.remove(), 450);
    } else if (old) old.remove();
    b.classList.toggle("is-all", sh.kind === "board");
    const pl = $("#player", stage); if (pl) pl.classList.toggle("is-board", sh.kind === "board"); // the collage holds clean, with its title
    // one portrait on the right: the caption keeps to the left column, clear of the photo (8 Dec)
    if (pl) pl.classList.toggle("pg-tall", sh.kind === "full" && sh.items.length === 1 && shapeOf(ratioOf(sh.it)) === "tall");
    if (sh.kind === "board") { tiles.forEach((t) => t.classList.add("is-in")); return; }
    const d = document.createElement("div");
    d.className = "pl-page cg-full is-front" + (sh.group ? " cg-group" : "") + (first || (back && sameGroup) ? " is-in" : "") + (st.paused ? " is-paused" : "");
    d.style.setProperty("--dir", back ? -1 : 1);
    d.innerHTML = sh.group ? groupLayerHtml(sh.items) : pageHtml({ items: sh.items }, { alt: st.pi % 2, full: true });
    if (!wrap.isConnected || wrap.dataset.tok !== tok) return;
    wrap.appendChild(d); void d.offsetWidth; d.classList.add("is-in"); // the first photo is simply there; the next ones slide in
    const v = $("video", d);
    if (v) { v.addEventListener("ended", () => { if (d.isConnected) onVideoEnd(); }); if (!st.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } }
  }
  // When each photo was taken (3 Dec, Ed): the date and time from the photo itself, in the local time of the place it was taken,
  // never the upload date. A photo without that information (saved from a message, a scan) shows nothing.
  // The prototype has no real camera data, so it makes a plausible time from the story's day and time of day.
  const NO_TAKEN = /drawing/; // a scanned drawing has no camera date
  function takenLabel(s, it) {
    if (!s || !it || NO_TAKEN.test(it.src || "")) return "";
    const idx = storyItems(s).findIndex((x) => x.src === it.src), start = { Morning: 9 * 60 + 12, Afternoon: 14 * 60 + 5, Evening: 18 * 60 + 20 }[s.tod] || 11 * 60 + 30;
    const mins = start + Math.max(0, idx) * 7, h = Math.floor(mins / 60) % 24, mm = mins % 60;
    return "Taken " + storyDate(s, s.m.slice(0, 4) !== thisYear) + ", " + ((h + 11) % 12 + 1) + ":" + pad2(mm) + " " + (h < 12 ? "am" : "pm");
  }
  const PRINT_SPOT = [[1120, 470, -4], [1010, 490, 3], [1190, 450, -2], [1060, 500, 5], [1150, 480, -3], [1000, 460, 2]]; // centre x, y, turn
  const stillOf = (x) => (x.type === "video" ? x.poster : x.src);
  function printHtml(it, k) {
    const [cx, cy, turn] = PRINT_SPOT[k % PRINT_SPOT.length], rr = ratioOf(it);
    let w = 980, h = w / rr; if (h > 680) { h = 680; w = h * rr; }
    return '<div class="pr-print" style="left:' + cx + "px;top:" + cy + "px;width:" + Math.round(w) + "px;height:" + Math.round(h) + "px;--turn:" + turn + "deg;background-image:url(" + stillOf(it) + ')"></div>';
  }
  function playStory(id, from) { SP.from = from || { route: "home", key: "home" }; go("story/" + id); }
  const MONTH_SECS = 2.2, STITLE_SECS = 3; // × PACE() on a care TV
  S.story = {
    html() { return '<div class="scr player story" id="player"></div>'; },
    mount(arg) {
      const all = tlStories().map((s) => s.id);
      if (arg === "all") { SP.mode = "all"; SP.list = all; SP.si = 0; }
      else { if (!TLmap[arg] || !all.includes(arg)) return go("home", true); SP.mode = "one"; SP.list = [arg]; SP.si = 0; }
      if (!SP.from) SP.from = { route: "home", key: "home" };
      SP.paused = false;
      this.load();
      let last = performance.now();
      this.tick = setInterval(() => { const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now; if (!SP.paused && !document.hidden) this.advance(dt); }, 100);
    },
    unmount() { clearInterval(this.tick); clearTimeout(this.quietT); $$("video", stage).forEach((v) => v.pause()); },
    story() { return TLmap[SP.list[SP.si]]; },
    load() {
      const s = this.story(), prev = SP.si > 0 ? TLmap[SP.list[SP.si - 1]] : null;
      SP.pages = pagesOf(storyItems(s)); SP.shots = playScript(storyItems(s)); SP.pi = 0; SP.t = 0; SP.elapsed = 0; SP.capCi = -1;
      SP.phase = SP.mode === "all" && (!prev || prev.m !== s.m) ? "month" : "title";
      lstate(SP.from.key).focusId = "st:" + s.id; // Back lands on the story you got to
      markWatched(s.id); // For you: a watched story leaves the list
      this.build();
    },
    count() { return SP.shots.length; },
    pageSecs() { // prints: the first photo 7 s, a print 4.5 s (a portrait 5 s), the collage 3.5 s · into the collage: a photo 6 s (two or three side by side 7 s), the collage holds 4.5 s · a new caption stays long enough to type and read
      const sh = SP.shots[SP.pi], one = sh.it || sh.items[0];
      const base = shotTime(SP.shots, SP.pi) || { hero: 7, print: one && one.o === "p" ? 5 : 4.5, collage: 3.5, video: 8 }[sh.kind]; // 7 Dec (May): a photo 8 s, the collage 15 s
      if (sh.kind === "collage" || sh.kind === "board" || !SP.newCap) return base * PACE();
      const cap = tlParts(this.story())[one.ci].cap; return Math.max(base, cap.length / 34 + readSecs(cap) * 0.6) * PACE();
    },
    advance(dt) {
      SP.elapsed += dt;
      if (SP.phase === "month") { if (SP.elapsed > MONTH_SECS * PACE()) { SP.phase = "title"; SP.elapsed = 0; this.build(); } return; }
      if (SP.phase === "title") { if (SP.elapsed > STITLE_SECS * PACE()) this.startPlay(); return; }
      if (SP.phase === "next") { if (SP.elapsed > NEXT_SECS) this.playNext(); return; }
      if (SP.phase === "done") return;
      const v = $("#plPhotos .is-front video", stage);
      if (v) { const d = v.duration && isFinite(v.duration) ? v.duration : 10; SP.t = Math.min(1, v.currentTime / d); this.progress(); return; }
      SP.t += dt / this.pageSecs();
      if (SP.t >= 1) this.step(1, true); else this.progress();
    },
    startPlay() { SP.phase = "play"; SP.elapsed = 0; SP.pages = pagesOf(storyItems(this.story())); SP.shots = playScript(storyItems(this.story())); SP.pi = Math.min(SP.pi, this.count() - 1); this.build(); },
    build() {
      const p = $("#player", stage); if (!p) return;
      const s = this.story(), from = storyFrom(s), care = s.fam === "community";
      const prev = phaseChange(this, p, SP.phase + SP.list[SP.si]); // a month card → the title → the first photo: each fades into the next
      p.classList.remove("is-quiet");
      p.classList.add("is-prints");
      if (SP.phase === "month") {
        const months = tlMonths(), mi = months.indexOf(s.m);
        p.innerHTML = '<div class="pl-photo kb kb-a" style="background-image:url(' + storyCover(s) + ')"></div><div class="pl-title-dim tl-dimmer"></div>' +
          '<div class="tl-monthcard"><p>' + tlTitle() + "</p><h1>" + MONTHS[+s.m.slice(5) - 1] + " <span>" + s.m.slice(0, 4) + "</span></h1>" +
          '<div class="mc-line"><i class="mc-fill" style="--from:' + (Math.max(0, mi - 1) / (months.length - 1)) * 100 + "%;--to:" + (mi / (months.length - 1)) * 100 + '%"></i>' +
          months.map((m, i) => '<b class="' + (i < mi ? "done" : i === mi ? "on" : "") + '" style="left:' + (i / (months.length - 1)) * 100 + '%"></b>').join("") + "</div></div>";
        handoff(p, prev); return;
      }
      if (SP.phase === "title") {
        const pill = care ? '<span class="tl-pill is-care">From ' + TV.community + "</span>" : from.length > 1 ? '<span class="tl-pill">Shared story · ' + from.length + " of the family</span>" : "";
        p.innerHTML = '<div class="pl-photo kb kb-a" style="background-image:url(' + storyCover(s) + ')"></div><div class="pl-title-dim"></div>' +
          '<div class="pl-title tl-titlecard">' + pill + "<h1>" + storyTitle(s) + "</h1><p>" + [s.title ? storyDate(s, s.m.slice(0, 4) !== thisYear) : s.m.slice(0, 4) !== thisYear ? s.m.slice(0, 4) : "", s.tod, s.place].filter(Boolean).join(DOT) + "</p>" +
          '<q class="tc-cap">' + esc(shortCap(tlParts(s)[0].cap, 90)) + "</q>" + // 29 Nov: when, where and who — and the sender's own words
          '<div class="tc-from">' + (care ? '<div class="stack"><img src="' + A("avatar-community.svg") + '" alt=""></div>' : avStack(from)) + "<span>" + (care ? TV.community : "From " + names(from)) + DOT + countLabel({ items: storyItems(s) }) + "</span></div></div>";
        handoff(p, prev); return;
      }
      const ctrls = '<div class="ctrls"><div class="ring" data-f data-act="prev"><img src="' + A("icon-chev-left-39.svg") + '" alt="Previous"></div>' +
        '<div class="ring" data-f data-act="pause" id="pp"><img src="' + A(SP.paused ? "icon-play-39.svg" : "icon-pause.svg") + '" alt=""></div>' +
        '<div class="ring" data-f data-act="next"><img src="' + A("icon-chev-right-39.svg") + '" alt="Next"></div></div>';
      p.innerHTML = '<div id="plPhotos"></div><div class="v-scrim-b"></div><div class="v-scrim-t"></div>' +
        '<div class="story-chip" id="storyChip"></div><div class="segs" id="segs"></div>' +
        '<div class="v-info"><div><div class="v-from" id="spFrom"></div><div class="v-caption t-body tw sp-cap" id="spCap"></div></div></div>' +
        '<div class="v-pctrls">' + ctrls + '</div><div class="v-progress"><i id="bar"></i></div>';
      focused = null; setFocus($("#pp", p));
      handoff(p, prev); // the title card fades out over the first photo
      this.wake();
      this.show(true); // after wake(): a caption that needs longer to read sets its own (longer) time
    },
    show(first) {
      const s = this.story(), wrap = $("#plPhotos", stage); if (!wrap) return;
      const sh = SP.shots[SP.pi], collage = sh.kind === "collage" || sh.kind === "board";
      const pg = { items: collage ? sh.items : [sh.it || sh.items[0]] }; // the photo this step brings in
      this.showShot(first);
      this.who(s, pg, collage);
    },
    // Prints on a table: one shot at a time (see shotsOf / drawShot)
    showShot(first) { const s = this.story(); drawShot({ shots: SP.shots, pi: SP.pi, dir: SP.dir, paused: SP.paused, title: storyTitle(s), sub: countLabel({ items: storyItems(s) }) + DOT + (s.fam === "community" ? TV.community : "From " + names(storyFrom(s))) }, first, () => this.step(1, true)); },
  };
  // Prints on a table, shared by a story and a memory: st = { shots, pi, dir, paused }; onVideoEnd moves on when a clip ends.
  function drawShot(st, first, onVideoEnd) {
      const SP = st; // (same names as the story player used)
      if (SP.shots[SP.pi].kind === "full" || SP.shots[SP.pi].kind === "board") return drawInto(st, first, onVideoEnd);
      $$(".cg-board, .cg-full", $("#plPhotos", stage)).forEach((e) => e.remove()); // switching style: clear the collage
      const sh = SP.shots[SP.pi], wrap = $("#plPhotos", stage), back = !first && SP.dir < 0;
      $$("video", wrap).forEach((v) => v.pause());
      const old = $(".pl-page.is-front", wrap);
      const slide = (layer) => { // a new full-screen layer slides in from the side we moved to; the old one drifts off and goes
        $$(".pl-page", wrap).forEach((e) => e.classList.remove("is-front"));
        layer.classList.add("is-front");
        if (SP.paused) layer.classList.add("is-paused");
        wrap.appendChild(layer);
        if (first || !old) { $$(".pl-page", wrap).forEach((e) => e !== layer && e.remove()); return; }
        layer.style.setProperty("--dir", SP.dir < 0 ? -1 : 1); old.style.setProperty("--dir", SP.dir < 0 ? -1 : 1);
        layer.classList.add("pr-enter"); void layer.offsetWidth; layer.classList.add("pr-go"); old.classList.add("pr-leave");
        setTimeout(() => { if (old.isConnected) old.remove(); layer.classList.remove("pr-enter", "pr-go"); }, 950);
      };
      if (sh.kind === "hero" || sh.kind === "video") {
        const d = document.createElement("div");
        d.className = "pl-page pr-table"; d.dataset.base = SP.pi;
        d.innerHTML = pageHtml({ items: [sh.it] }, { alt: SP.pi % 2, centred: true }) + '<div class="pr-dim"></div>';
        slide(d);
        const v = $("video", d);
        if (v) {
          v.addEventListener("ended", () => { if (d.classList.contains("is-front") && d.isConnected) onVideoEnd(); });
          if (!SP.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
        }
        return;
      }
      if (sh.kind === "print") {
        const baseIdx = SP.shots.indexOf(SP.shots.find((x) => x.kind === "hero" && x.it === sh.base));
        let tbl = old && old.classList.contains("pr-table") && +old.dataset.base === baseIdx && !back ? old : null;
        const k = SP.shots.slice(baseIdx + 1, SP.pi).length; // how many prints are already on the table
        if (!tbl) { // going back, or jumping: lay the table again, with the prints before this one already in place
          tbl = document.createElement("div");
          tbl.className = "pl-page pr-table is-dim"; tbl.dataset.base = baseIdx;
          tbl.innerHTML = pageHtml({ items: [sh.base] }, { centred: true }) + '<div class="pr-dim"></div>' +
            SP.shots.slice(baseIdx + 1, SP.pi).slice(-2).map((x, j, arr) => printHtml(x.it, k - arr.length + j).replace('class="pr-print"', 'class="pr-print is-in"')).join("");
          slide(tbl);
        }
        tbl.classList.add("is-dim");
        tbl.insertAdjacentHTML("beforeend", printHtml(sh.it, k));
        const pr = tbl.lastElementChild;
        if (back) pr.classList.add("is-in"); else { void pr.offsetWidth; requestAnimationFrame(() => pr.classList.add("is-in")); }
        const all = $$(".pr-print", tbl); if (all.length > 3) all[0].remove(); // three prints at most on the table
        return;
      }
      // collage: every photo settles into one layout over the table, then the story fades
      const n = sh.items.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 12;
      const cw = (1920 - gap * (cols - 1)) / cols, ch = (1080 - gap * (rows - 1)) / rows;
      const d = document.createElement("div");
      d.className = "pl-page pr-collage";
      d.innerHTML = sh.items.map((x, i) => { const c = i % cols, rw = Math.floor(i / cols), last = i === n - 1 && n % cols, w = last ? 1920 - c * (cw + gap) : cw;
        return '<i style="left:' + Math.round(c * (cw + gap)) + "px;top:" + Math.round(rw * (ch + gap)) + "px;width:" + Math.round(w) + "px;height:" + Math.round(ch) + "px;--i:" + i + ";background-image:url(" + stillOf(x) + ')"></i>'; }).join("");
      $$(".pl-page", wrap).forEach((e) => e.classList.remove("is-front"));
      d.classList.add("is-front"); wrap.appendChild(d);
      if (old) setTimeout(() => old.isConnected && old.remove(), 1200);
      void d.offsetWidth; requestAnimationFrame(() => d.classList.add("is-in"));
  }
  Object.assign(S.story, {
    // Who sent this page, and their caption (typed out when it's a new person's part)
    who(s, pg, collage) {
      const by = [...new Set(pg.items.map((x) => x.by))], part = tlParts(s)[pg.items[0].ci], care = s.fam === "community";
      $("#spFrom", stage).innerHTML = (care ? '<img src="' + A("avatar-community.svg") + '" alt="">' : by.length > 1 ? avStack(by) : '<img src="' + avatarOf(by[0]) + '" alt="">') +
        '<div><div class="t-title">' + (care ? TV.community : names(by)) + '</div><div class="meta t-body">' + storyTitle(s) + DOT + (collage ? countLabel({ items: storyItems(s) }) : takenLabel(s, pg.items[0]) || (pg.items.length > 1 ? pg.items.length + " photos" : pg.items[0].type === "video" ? "Video" : "Photo")) + "</div></div>";
      SP.newCap = !collage && pg.items[0].ci !== SP.capCi;
      if (SP.newCap) { SP.capCi = pg.items[0].ci; typeInto($("#spCap", stage), part.cap, 30 / PACE()); this.wake(Math.max(4000, (readSecs(part.cap) * 1000 + (part.cap.length / 30) * 1000) * PACE())); }
      $("#storyChip", stage).innerHTML = "<b>" + (SP.mode === "all" ? "Family timeline" : storyFrom(s).length > 1 ? "Shared story" : "Story") + '</b><span class="sep">' +
        (SP.mode === "all" ? storyTitle(s) + DOT + (SP.si + 1) + " of " + SP.list.length : storyTitle(s)) + "</span>";
      const cnt = this.count(), n = Math.min(cnt, 12);
      $("#segs", stage).innerHTML = cnt > 12 ? "" : Array.from({ length: n }, (_, i) => '<i class="' + (i < SP.pi ? "done" : i === SP.pi ? "on" : "") + '"><b></b></i>').join("");
      this.progress();
    },
    progress() {
      const bar = $("#bar", stage); if (bar) bar.style.width = ((SP.pi + SP.t) / this.count()) * 100 + "%";
      const seg = $("#segs i.on b", stage); if (seg) seg.style.width = SP.t * 100 + "%";
    },
    step(d, auto) {
      if (SP.phase !== "play") return;
      SP.t = 0;
      SP.dir = d > 0 ? 1 : -1; SP.manual = !auto; SP.lastPi = SP.pi;
      if (d > 0) { if (SP.pi < this.count() - 1) SP.pi++; else return this.end(auto); }
      else if (SP.pi > 0) SP.pi--;
      if (!auto) { SP.paused = false; const pp = $("#pp img", stage); if (pp) pp.src = A("icon-pause.svg"); this.wake(); }
      this.show();
    },
    end(auto) {
      const rest = () => (auto ? (SP.phase = "done") : this.exit()); // played to the end, nobody pressing: it holds on the collage; 2 minutes later, the memory wall
      if (SP.mode === "all") { if (SP.si < SP.list.length - 1) { SP.si++; return this.load(); } return rest(); }
      const order = tlStories().map((x) => x.id), next = order[order.indexOf(SP.list[0]) + 1];
      if (!next) return rest();
      SP.phase = "next"; SP.elapsed = 0; SP.nextId = next;
      const n = TLmap[next], p = $("#player", stage), card = document.createElement("div");
      $$("video", p).forEach((v) => v.pause());
      card.className = "upnext";
      card.innerHTML = '<p class="t-small muted">Up next on the timeline</p><div class="un-row"><div class="un-thumb" style="background-image:url(' + storyCover(n) + ')"></div><div>' +
        (storyFrom(n).length > 1 ? '<span class="kind tl-shared">Shared</span>' : "") + "<b>" + storyTitle(n) + "</b><span>" + (n.title ? storyDate(n) + DOT : "") + "From " + names(storyFrom(n)) + "</span></div></div>" +
        '<p class="t-small muted">Plays in 5 s' + DOT + "OK to play now" + DOT + 'Back to stop</p><div class="drain is-run"></div>';
      p.classList.remove("is-quiet");
      p.appendChild(card);
    },
    playNext() { SP.list = [SP.nextId]; SP.si = 0; history.replaceState(null, "", "#story/" + SP.nextId); currentRoute = "story/" + SP.nextId; this.load(); },
    togglePause() {
      SP.paused = !SP.paused;
      const pp = $("#pp img", stage); if (pp) pp.src = A(SP.paused ? "icon-play-39.svg" : "icon-pause.svg");
      const v = $("#plPhotos .is-front video", stage); if (v) { if (SP.paused) v.pause(); else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } }
      $$(".pl-page", stage).forEach((e) => e.classList.toggle("is-paused", SP.paused));
      this.wake();
    },
    wake(ms) {
      const p = $("#player", stage); if (!p) return;
      p.classList.remove("is-quiet"); clearTimeout(this.quietT);
      this.quietT = setTimeout(() => { if (!SP.paused && SP.phase === "play") p.classList.add("is-quiet"); }, Math.max(ms || 0, 4000));
    },
    exit() {
      const f = SP.from || { route: "home", key: "home" };
      SP.from = null;
      if (f.key === "home") TLV.view = "months"; // so the focus can land on the story
      go(f.route);
    },
    act(a) { if (a === "prev") this.step(-1); else if (a === "next") this.step(1); else if (a === "pause" && SP.phase === "play") this.togglePause(); },
    key(k) {
      if (k === "back") { this.exit(); return true; }
      if (SP.phase === "month" || SP.phase === "title") { if (k === "ok") this.startPlay(); return true; }
      if (SP.phase === "next") { if (k === "ok") this.playNext(); return true; }
      const quiet = $("#player", stage).classList.contains("is-quiet");
      if (k === "left" || k === "right") { press($('[data-act="' + (k === "left" ? "prev" : "next") + '"]', stage)); return true; }
      if (k === "ok") { if (quiet) { this.wake(); return true; } if (focused && focused.dataset.act !== "pause") press(focused); else this.togglePause(); return true; }
      if (k === "up" || k === "down") { this.wake(); return true; }
    },
  });

  /* ================= The memory wall (left alone 2 minutes, on any screen) ================= */
  // 7 Dec (client feedback): ambient mode and the slideshow are gone; the memory wall is the one idle screen, on every TV
  // (the care TV too, slower). Which wall: #ambient → the family's wall (all their photos) · #ambient/<memory> → that
  // memory's wall (left alone on a memory) · #ambient/<moment> → that upload's wall (left alone on a moment); an upload of
  // ONE photo shows just that photo, full screen. Old #ambient/slides-<moment> links open that upload's wall.
  S.ambient = {
    html(arg) {
      const id = arg && arg.startsWith("slides-") ? arg.slice(7) : arg;
      this.src = id && (MEM[id] || MOMENTS[id]) ? id : null;
      const ph = this.wallPhotos();
      return ph.length === 1 ? this.oneHtml(ph[0]) : this.wallHtml();
    },
    mount() { this.wallMount(); },
    oneHtml(p) { // one photo: on its own, full screen (a portrait over a blurred copy of itself), the time bottom left
      return '<div class="scr amb wall wall-one"><div class="wall-photo"><div class="pl-page is-front">' + pageHtml({ items: [{ type: "photo", src: p.src, o: p.o || "l" }] }, { centred: true }) + '</div></div><div class="wall-scrim"></div>' +
        topbar(true, false) + '<div class="wall-clock"><div class="wall-time" id="ambTime"></div><div class="wall-sub sep" id="ambDate"></div></div></div>';
    },
    unmount() { clearTimeout(this.t); clearInterval(this.c); clearInterval(this.w); },
    // Memory wall (29 Nov, from the client's deck: "a slow wall of their moments, with the time and what is new").
    // Columns of photos (one tall, or two stacked) drift slowly left and loop; every few seconds one photo quietly changes;
    // this month's photos carry a small New. Bottom left: the time, the day and what's new. Any key → Home.
    // 30 Nov, where it shows: the family's wall (all their photos) when Home is left alone or the timeline plays to the end;
    // a memory's own wall (its photos, its title) when it plays to the end; a big upload's own wall the same way.
    wallPhotos() {
      const s = this.src;
      if (s && MEM[s]) return MEM[s].photos.map((id) => ({ src: phSrc(id), o: PH[id].o, isNew: false }));
      if (s && MOMENTS[s]) return MOMENTS[s].items.filter((it) => it.type === "photo").map((it) => ({ src: it.src, o: it.o, isNew: false }));
      return Object.keys(PH).map((id) => ({ src: phSrc(id), o: PH[id].o, isNew: PH[id].m === THIS_MONTH }));
    },
    wallHtml() {
      const ph = this.wallPhotos(), cols = []; let i = 0;
      const nextId = () => ph[i++ % ph.length];
      for (let c = 0; c < 10; c++) { const p = nextId(); cols.push(p.o === "p" || c % 3 === 1 ? { w: 400, ids: [p] } : { w: 540, ids: [p, nextId()] }); }
      const tile = (p) => '<i class="wall-tile' + (p.isNew ? " is-new" : "") + '" style="background-image:url(' + p.src + ')"></i>';
      const track = cols.map((c) => '<div class="wall-col" style="width:' + c.w + 'px">' + c.ids.map(tile).join("") + "</div>").join("");
      return '<div class="scr amb wall"><div class="wall-track" style="animation-duration:' + Math.round(170 * PACE()) + 's">' + track + track + '</div><div class="wall-scrim"></div>' +
        topbar(true, false) + '<div class="wall-clock"><div class="wall-time" id="ambTime"></div><div class="wall-sub sep" id="ambDate"></div></div></div>';
    },
    wallMount() {
      const fresh = {}; Object.values(MOMENTS).forEach((m) => { if (m.isNew && !m.hidden && m.by && (m.fam !== "community" || isCare())) fresh[m.by] = (fresh[m.by] || 0) + 1; });
      const top = Object.entries(fresh).sort((x, y) => y[1] - x[1])[0];
      this.newLine = top ? top[1] + " new from " + PEOPLE[top[0]].name : "All caught up. Pop the kettle on.";
      const s = this.src, n = this.wallPhotos().length; // a memory's or a big upload's wall names itself instead
      if (s && MEM[s]) this.newLine = MEM[s].title + DOT + n + " photos";
      else if (s && MOMENTS[s]) this.newLine = "From " + PEOPLE[MOMENTS[s].by].name + DOT + (n === 1 ? "1 photo" : n + " photos");
      this.wallClock = () => { const d = new Date(), t = $("#ambTime", stage); if (!t) return; t.textContent = clock12(d); $("#ambDate", stage).textContent = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()] + DOT + this.newLine; };
      this.wallClock(); this.c = setInterval(() => this.wallClock(), 5000);
      const srcs = this.wallPhotos().map((p) => p.src);
      this.w = setInterval(() => { // one photo changes at a time, with a slow fade
        const tiles = $$(".wall-tile", stage); if (!tiles.length) return;
        const t = tiles[Math.floor(Math.random() * tiles.length)], b = document.createElement("b");
        b.style.backgroundImage = "url(" + srcs[Math.floor(Math.random() * srcs.length)] + ")"; t.appendChild(b);
        requestAnimationFrame(() => b.classList.add("is-in"));
        setTimeout(() => { t.style.backgroundImage = b.style.backgroundImage; b.remove(); }, 1800);
      }, 4500 * PACE());
    },
    key() { go("home"); return true; },
    click() { go("home"); },
  };

  /* ================= First run (2 Dec): Who's watching? → Home, greeting you while the moments arrive ================= */
  // From the client's deck, in our style. Connecting (QR, or the code from family) leads here instead of straight to Home.
  const phoneName = () => (isCare() ? TV.resident : "Lisa"); // the name the family gave this TV on the phone
  const viewerName = () => store.get("viewer_" + TV.kind, "") || phoneName();
  const applyViewer = () => Object.values(TVS).forEach((t) => { const v = store.get("viewer_" + t.kind, ""); t.name = (v || (t.kind === "care" ? t.resident : "Lisa")) + "’s TV"; });
  applyViewer();

  // Who's watching? The person in front of the TV types their first name with big keys (or a keyboard). It names the TV
  // everywhere ("Lisa’s TV": on the phones, in notifications, in the greeting). Stay a Mystery (was Later, was Skip, 8 Dec) → the name the family gave it on the phone.
  // 1 Dec: the keyboard, after looking at how TVs do it. Netflix, YouTube, Roku and Samsung's "ABC" keyboard are alphabetical
  // grids (fewest presses with a remote; Samsung's own guidance: ABC for ordinary text, QWERTY for email and passwords);
  // Google TV's Gboard and Samsung's QWERTY put a number row on top like a phone. 2 Dec (May): QWERTY it is (A–Z removed),
  // 10 columns × 5 rows: numbers, Q–P, A–L and a hyphen, Shift · Z–M · apostrophe · Delete, then Space, Done and Stay a Mystery (Done and it share the last 6 columns, 8 Dec: the copy rule's "a little fun"), so
  // everything shares one width. Shift works like a phone: a capital comes by itself at the start and after a space,
  // hyphen or apostrophe (Mary-Anne, D'Arcy); pressing Shift locks capitals on (all capitals) until pressed again. The
  // letters on the keys always show which you'll get. 2 Dec (May): no name suggestion above the keys ("Is this you?"): the
  // phone often doesn't know the person's name, so the person in front of the TV always types it.
  const KB_ROWS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL-", "⇧ZXCVBNM'⌫"];
  const KB_ICON = {
    del: '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M10 2h18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H10L2 12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 8l8 8M23 8l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    shift: '<svg viewBox="0 0 24 28" aria-hidden="true"><path class="kb-arrow" d="M12 3l9 9.5h-5V20H8v-7.5H3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path class="kb-lockbar" d="M7 25h10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    space: '<svg viewBox="0 0 40 16" aria-hidden="true"><path d="M3 4v8h34V4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  function kbHtml() {
    const key = (k) => k === "⌫" ? '<span class="kb-key kb-icon" data-f data-act="del" aria-label="Delete" title="Delete">' + KB_ICON.del + "</span>"
      : k === "⇧" ? '<span class="kb-key kb-icon kb-shift" data-f data-act="shift" id="kbShift" aria-label="Capitals" title="Capitals">' + KB_ICON.shift + "</span>"
      : '<span class="kb-key" data-f data-act="k" data-k="' + k + '"' + (k === "Q" ? ' id="first"' : "") + ">" + k + "</span>";
    return '<div class="kb kb-qwerty">' + KB_ROWS.map((row) => [...row].map(key).join("")).join("") +
      '<span class="kb-key kb-icon kb-w4" data-f data-act="space" aria-label="Space" title="Space">' + KB_ICON.space + "</span>" +
      '<span class="kb-key kb-done kb-w3" data-f data-act="done">Done</span><span class="kb-key kb-skip kb-w3" data-f data-act="skip">Stay a Mystery</span></div>';
  }
  // 2 Dec: the right side of Who's watching? is the phone of whoever connected the TV, showing where the name goes: their
  // notification ("Lisa’s TV is ready"), the TV chip on their TeaTime Home, and "Seen on Lisa’s TV" under a moment. Dark, like
  // the mobile app. Every "Lisa’s TV" on it follows what is typed (empty: the name the family gave it).
  function namePhoneHtml() {
    const by = FIRST.by, fam = (isCare() ? CARE_FAMILIES() : FAMILIES)[0], ss = tlStories().slice(-4).reverse();
    const tv = '<b class="js-tv"></b>';
    return '<div class="np" aria-hidden="true"><div class="np-phone"><div class="np-screen">' +
      '<div class="np-status"><span>9:41</span><i></i></div>' +
      '<div class="np-push"><img src="' + A("logo-emblem.svg") + '" alt=""><div><p><span>TeaTime</span><span>now</span></p><div class="js-npmsg">' + tv + " is ready. Your " + FIRST.total + " moments are on it.</div></div></div>" +
      '<div class="np-app"><div class="np-title">' + esc(famName(fam)) + '</div><div class="np-row"><span class="np-chip"><i></i>' + tv + "</span><span>" + fam.members.length + " members</span></div>" +
      '<div class="np-post"><div class="np-who"><img src="' + avatarOf(by) + '" alt=""><span><b>' + PEOPLE[by].name + "</b> · just now<em>Seen on " + tv + "</em></span></div>" +
      '<div class="np-grid">' + ss.map((s) => '<i style="background-image:url(' + storyCover(s) + ')"></i>').join("") + "</div>" +
      "</div></div></div></div>" +
      '<p class="np-cap"><img src="' + avatarOf(by) + '" alt="">On ' + PEOPLE[by].name + "’s phone</p></div>";
  }
  S.name = {
    html() {
      return '<div class="scr first-run">' + glows +
        namePhoneHtml() + topbarCompact +
        // three groups with room between them (2 Dec, May): who and why · the name · the keys
        '<div class="fr-copy"><div class="fr-g"><p class="fr-eye">Connected to ' + famName((isCare() ? CARE_FAMILIES() : FAMILIES)[0]) + '</p><div class="t-hero">Who’s watching?</div>' +
        '<p class="fr-sub">Type your first name, so your family knows whose TV this is.</p></div>' +
        '<div class="fr-g"><div class="fr-field"><span id="frName"></span><i class="tw-caret"></i><span class="fr-suf" id="frSuf">’s TV</span><span class="fr-ph" id="frPh">Your first name</span></div></div>' +
        '<div class="fr-g">' + kbHtml() + '<p class="fr-hint">Stay a mystery, and your family can name this TV from their phone.</p></div></div></div>';
    },
    mount() { this.v = ""; this.caps = false; this.paint(); },
    upper() { return this.caps || !this.v || /[ '-]$/.test(this.v); }, // Caps on, or the start of a name / word
    paint() { $("#frName", stage).textContent = this.v; $("#frPh", stage).style.display = this.v ? "none" : ""; $("#frSuf", stage).style.display = this.v ? "" : "none"; // "Mia" + a faint "’s TV": what the family will see
      const tvName = this.v.trim() ? this.v.trim() + "’s TV" : FIRST.via === "qr" && !isCare() ? "New TV" : phoneName() + "’s TV"; // the phone on the right follows along (scanned, nothing typed yet: "New TV", as on the phones)
      const msg = $(".js-npmsg", stage), asking = tvName === "New TV"; // 3 Dec (mobile): until it's named, the phone says it's asking; then "May’s TV is ready"
      if (msg && msg.dataset.asking !== String(asking)) { msg.dataset.asking = String(asking); msg.innerHTML = asking ? "Your TV is connected. It’s asking who’s watching." : '<b class="js-tv"></b> is ready. Your ' + FIRST.total + " moments are on it."; }
      $$(".js-tv", stage).forEach((e) => { if (e.textContent !== tvName) { e.textContent = tvName; e.classList.remove("is-new"); void e.offsetWidth; e.classList.add("is-new"); } });
      const up = this.upper(); // the letters on the keys show what you'll get; Shift lights up when it's on (locked) or coming by itself
      $$(".kb-key[data-k]", stage).forEach((e) => { if (/[A-Z]/.test(e.dataset.k)) e.textContent = up ? e.dataset.k : e.dataset.k.toLowerCase(); });
      const sh = $("#kbShift", stage); sh.classList.toggle("is-on", this.caps); sh.classList.toggle("is-auto", !this.caps && up);
      sh.setAttribute("aria-label", "Capitals " + (this.caps ? "on" : "off")); sh.title = this.caps ? "Capitals on: press to turn off" : "Capitals: press for all capitals";
    },
    typeChar(c, real) { // on-screen keys follow Shift; a real keyboard's own Shift counts too. Never two spaces.
      if (this.v.length >= 16 || (c === " " && (!this.v || this.v.endsWith(" ")))) return;
      this.v += (real && c !== c.toLowerCase()) || this.upper() ? c.toUpperCase() : c.toLowerCase(); this.paint();
    },
    act(a, el) {
      if (a === "k") this.typeChar(el.dataset.k);
      if (a === "del") { this.v = this.v.slice(0, -1); this.paint(); }
      if (a === "space") this.typeChar(" ");
      if (a === "shift") { this.caps = !this.caps; this.paint(); }
      if (a === "done") this.finish(this.v);
      if (a === "skip") this.finish("");
    },
    finish(v) { store.set("viewer_" + TV.kind, v.trim()); applyViewer(); startGreeting(); },
    key(k) {
      if (k === "delete") { this.act("del"); return true; }
      if (k === "back") { if (this.v) this.act("del"); else this.finish(""); return true; } // Back takes a letter off; with nothing typed it skips
    },
  };

  // 2 Dec (Ed, Peter: "otherwise we've got two home screens"): the Welcome and First viewing screens are gone. After Who's
  // watching? the TV goes straight to Home, the place it will open on every day. Home greets the person by name, shows the
  // moments arriving on the timeline itself (a small bar beside Months · Years; new stories join the line), and its one button
  // plays what has arrived ("Watch while you wait"). Left alone, after 20 s the timeline starts playing itself (Cinematic).
  // #arriving (review panel) starts the first use again from the beginning.
  function startGreeting() { FIRST.greet = true; FIRST.greetId = null; FIRST.doneAt = ARRIVE_AT >= 1 ? performance.now() : 0; LSTATE.home = null; go("home", true); }
  S.arriving = { html: () => '<div class="scr"></div>', mount() { paired = true; store.set("paired", true); FIRST.t0 = performance.now(); startGreeting(); } };
  function greetHtml() {
    const c = FIRST_WORDS, fam = (isCare() ? CARE_FAMILIES() : FAMILIES)[0];
    const who = [...new Set(tlAll().flatMap(storyFrom))].filter((p) => PEOPLE[p] && PEOPLE[p].avatar && !["activities", "priya"].includes(p)).slice(0, 4);
    return '<div class="hero-title tl-title">Welcome, ' + esc(viewerName()) + ".</div>" +
      '<div class="tl-meta">' + avStack(who) + '<span class="sep">' + famName(fam) + (isCare() ? DOT + "and " + TV.community : "") + "</span></div>" +
      '<div class="hero-quote is-caption tw" data-text="' + esc(c.quote(FIRST.total, !arriving())) + '"></div>';
  }
  // The arriving status (2 Dec, May: not beside Months · Years; it goes away when done, so it belongs with the TV's own status).
  // Default: a small pill in the top bar, beside "Lisa's TV", where a TV shows what the device itself is doing. It stays put on
  // every story, never covers the photos, and is gone when everything is here. Option to compare: above the title, where the
  // eye starts (review panel → Arriving). The pill: a ring filling up · "Still arriving" · "54 of 100"; then a tick and
  // "All 100 moments are here" for 5 s, then it fades away. No toast: the progress lasts minutes, a toast would cover the photos.
  const arrBox = () => '<div class="arr-st arr-' + TLV.arrpos + (arrHtml() ? "" : " is-empty") + '" id="tlArr">' + arrHtml() + "</div>";
  function arrHtml() {
    if (!FIRST.t0) return "";
    const n = arrived();
    if (n >= FIRST.total) return FIRST.doneAt && (ARRIVE_AT != null || performance.now() - FIRST.doneAt < 5000) ? '<i class="arr-ring is-done"></i><span>All ' + FIRST.total + " moments are here</span>" : "";
    return '<i class="arr-ring" style="--p:' + ((n / FIRST.total) * 100).toFixed(1) + '%"></i><span>Still arriving</span><b>' + n + " of " + FIRST.total + "</b>";
  }
  function arrivalTick(scr) {
    if (!FIRST.t0 || current !== "home" || screen !== scr) return;
    const done = !arriving();
    if (done && !FIRST.doneAt) FIRST.doneAt = performance.now();
    if (tlRowOf(scr) >= 0 && (tlStories().length !== scr.arrCount || done !== scr.arrDone)) { // new stories join the line; when all are here, the button says Play the timeline again
      const was = scr.arrDone; scr.arrCount = tlStories().length; scr.arrDone = done; scr.refresh();
      if (done && !was && FIRST.greet) { scr.lastHero = null; scr.hero(scr.item(tlRowOf(scr), lstate("home").cols[tlRowOf(scr)] || 0)); } // the greeting's words, now that everything is here
    }
    const el = $("#tlArr", stage); if (el) { const h = arrHtml(); if (el.innerHTML !== h) el.innerHTML = h; el.classList.toggle("is-empty", !h); }
    if (done && performance.now() - FIRST.doneAt > 6000) clearInterval(scr.arrIv);
  }
  function endGreeting(scr) { // left alone on the greeting: it steps aside and the timeline plays itself
    FIRST.greet = false;
    const tr = tlRowOf(scr), st = lstate("home"); if (tr < 0) return;
    scr.lastHero = null; setFocus(scr.el(tr, st.cols[tr] || 0)); AUTO.last = 0;
  }

  /* ================= Watch together / Live (1 Dec: May's idea, chosen; replaces Memory channels) ================= */
  // "Live" is not a channel you open. The TV is live when the person in front of it CHOSE to watch: pressed Play the timeline,
  // opened a story, a memory or a moment. Never when it plays by itself (Cinematic, the memory wall, the slideshow), so nobody
  // is told "Mum is watching" when the TV is only on in an empty room. Then the people whose photos are on screen get one
  // notification on the phone ("Lisa is watching Christmas at Mum's — say hi"), and what they send slides in from the right,
  // as a family chat (2 Dec). The person watching can't type; Up on the remote reacts. A small "Live" pill tells them
  // their family can say hi (no surprise), and This TV → Manage has a switch to turn Live off (then nobody is told).
  // In this prototype the phone side is simulated from the review panel ("Live: a message from the family").
  const LIVE_LINES = {
    sarah: ["That was such a good day, Mum.", "Look at Lily's face!", "Wish you'd been there with us."],
    ed: ["Best day of the year, that one.", "Hi Lisa! Glad you're watching."],
    tom: ["Hi Nan! That's me!", "Nan, did you see my trophy?"],
    may: ["Miss you, Mum. Watching with you from Sydney."],
  };
  let liveTurn = 0, LIVE_ON = store.get("live", true);
  const LIVE_SCREENS = ["story", "play", "viewer"]; // where someone chose to watch (7 Dec: and Home while Cinematic Mode plays, see liveHere)
  const liveHere = () => LIVE_SCREENS.includes(current) || (current === "home" && CINE.on);
  function liveSenders() { // the people whose photos are on screen, else the family
    let ids = [];
    if (current === "story" && SP.list.length && TLmap[SP.list[SP.si]]) ids = storyFrom(TLmap[SP.list[SP.si]]);
    else if (current === "play" && MEM[PL.id]) ids = MEM[PL.id].from || [];
    else if (current === "viewer" && V.list.length && MOMENTS[V.list[V.mi]]) ids = [MOMENTS[V.list[V.mi]].by];
    ids = ids.filter((p) => LIVE_LINES[p]);
    return ids.length ? ids : ["sarah", "ed"];
  }
  // 2 Dec (May): the messages are a family chat, docked on the right — names, faces, times, bubbles grouped by sender,
  // newest at the bottom, like reading a chat on the phone. The person watching can't type, but can react:
  //   Up            → reactions on the newest message (❤️ 😂 😮 👏), Left/Right to pick, OK to send, Back to cancel
  //   Back          → hide the chat (the story keeps playing; the pill then says "▲ Chat" and counts what's new)
  //   Up, when hidden → open it again
  // A new message opens it again by itself. Left alone for 30 s (45 s on a care TV) it tucks away. While an "Up next"
  // card is showing, the chat steps aside so it never covers the card, and comes back after.
  const LV = { msgs: [], open: false, unread: 0, pick: -1, tuckT: 0, timeT: 0 };
  const REACTS = ["❤️", "😂", "😮", "👏"];
  const liveChat = () => $("#lchat", stage);
  const liveBlocked = () => !!$(".upnext", stage); // the chat steps aside for an Up next card
  function liveClear() { // the watch is over (Cinematic Mode stopped on Home): the pill and the chat go
    clearTimeout(LV.tuckT); clearInterval(LV.timeT);
    $$(".live-pill, #lchat", stage).forEach((e) => e.remove());
  }
  function liveBegin() { // the pill, once per watch: "● LIVE  Sarah and Ed can say hi", then it shrinks to "● LIVE"
    if ($(".live-pill", stage)) return;
    Object.assign(LV, { msgs: [], open: false, unread: 0, waiting: 0, pick: -1 });
    const who = liveSenders();
    stage.insertAdjacentHTML("beforeend", '<div class="live-pill"><i></i><span>Live</span><b>' + names(who) + ' can say hi</b><em id="lpNew"></em></div>' +
      '<div class="lchat" id="lchat"><div class="lc-head"><div class="lc-stack">' + who.map((p) => '<img src="' + avatarOf(p) + '" alt="" data-by="' + p + '">').join("") + "</div>" +
      "<div><b>Family chat</b><span>They know you’re watching</span></div></div>" +
      '<div class="lc-list" id="lcList"></div><div class="lc-foot" id="lcFoot"></div></div>');
    liveFoot();
    const pill = $(".live-pill", stage); setTimeout(() => pill.isConnected && pill.classList.add("is-small"), 6000 * PACE());
    clearInterval(LV.timeT); LV.timeT = setInterval(() => { if (!liveChat()) return clearInterval(LV.timeT); liveTimes(); }, 20000);
  }
  const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? "now" : m + " min"; };
  function liveTimes() { $$(".lc-time", stage).forEach((e) => (e.textContent = ago(+e.dataset.t))); }
  function liveFoot(note) { // the remote keys, or for a moment "Ed will see your ❤️"
    const f = $("#lcFoot", stage); if (!f) return;
    f.classList.toggle("is-note", !!note);
    f.innerHTML = note || (LV.pick >= 0 ? '<span><i class="kc">▲ ▼</i>Message</span><span><i class="kc">◀ ▶</i>Reaction</span><span><i class="kc">OK</i>Send</span><span><i class="kc">Back</i></span>'
      : '<span><i class="kc">▲</i>React</span><span><i class="kc">Back</i>Hide chat</span>');
  }
  function livePill() { // closed with something to read: "● LIVE  💬 2  ▲ Chat"
    const e = $("#lpNew", stage); if (!e) return;
    const show = !LV.open && LV.msgs.length;
    // messages that came while an Up next card was up: "2 new" on the pill until the card goes (CSS hides it after)
    const wait = LV.waiting ? '<span class="lp-n lp-wait">' + LV.waiting + " new</span>" : "";
    e.innerHTML = wait + (show ? (LV.unread ? '<span class="lp-n">' + LV.unread + " new</span>" : "") + '<span class="kc">▲</span>Chat' : "");
    $(".live-pill", stage).classList.toggle("has-chat", !!(show || wait));
  }
  function liveShow(on) {
    const c = liveChat(); if (!c) return;
    LV.open = on; if (on) { LV.unread = 0; LV.waiting = 0; } else livePickClose(true);
    c.classList.toggle("is-open", on); livePill();
    clearTimeout(LV.tuckT);
    if (on) LV.tuckT = setTimeout(() => { if (LV.pick < 0) liveShow(false); }, (isCare() ? 45000 : 30000) * PACE()); // left alone, it tucks away
  }
  function liveSay(by, text, at) { // at: when it was sent (the busy-chat demo backdates a few)
    if (!LIVE_ON || !liveHere()) return false;
    liveBegin();
    const list = $("#lcList", stage), last = LV.msgs[LV.msgs.length - 1], t = at || Date.now();
    LV.msgs.push({ by, text, t, react: null });
    const stack = $(".lc-stack", stage); // someone new joins in: their face joins the chat's header
    if (stack && !$('img[data-by="' + by + '"]', stack)) stack.insertAdjacentHTML("beforeend", '<img src="' + avatarOf(by) + '" alt="" data-by="' + by + '">');
    const m = document.createElement("div");
    m.className = "lc-msg" + (last && last.by === by ? " is-more" : ""); // a second message from the same person: just the bubble
    m.innerHTML = '<img class="lc-av" src="' + avatarOf(by) + '" alt=""><div class="lc-body"><p class="lc-name"><b>' + PEOPLE[by].name + '</b><span class="lc-time" data-t="' + t + '">now</span></p>' +
      '<div class="lc-bubble">' + esc(text) + '<span class="lc-react"></span></div></div>';
    list.appendChild(m);
    if (LV.pick < 0) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" }); // the newest in view (not while choosing an older one)
    requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("is-in")));
    liveTimes();
    if (liveBlocked()) { LV.waiting = (LV.waiting || 0) + 1; LV.open = true; liveChat().classList.add("is-open"); livePill(); return true; } // shows once the Up next card has gone
    liveShow(true); // a new message opens the chat again, even if it was hidden
    return true;
  }
  // Reacting (2 Dec): Up opens the reactions on the newest message; Up again moves them to the message above (and further
  // up, the list scrolls), Down moves back down (below the newest: cancel). The chosen message gets a white ring. If it
  // already has a reaction, that one is picked to start with, so OK keeps it and Left/Right changes it.
  function livePickOpen(i) {
    const els = $$(".lc-msg", stage); if (!els.length) return;
    if (i == null) i = els.length - 1;
    const old = $("#lcPick", stage); if (old) old.remove();
    $$(".lc-msg.is-target", stage).forEach((e) => e.classList.remove("is-target"));
    const m = els[i], had = REACTS.indexOf(LV.msgs[i].react);
    LV.target = i; if (LV.pick < 0) LV.pick = had >= 0 ? had : 0; else if (had >= 0) LV.pick = had;
    clearTimeout(LV.tuckT);
    m.classList.add("is-target");
    $(".lc-body", m).insertAdjacentHTML("beforeend", '<div class="lc-pick" id="lcPick">' + REACTS.map((e, n) => '<span data-r="' + n + '">' + e + "</span>").join("") + "</div>");
    liveScrollTo(m); livePickDraw(); liveFoot();
  }
  function liveScrollTo(m) { // keep the chosen message (and its reactions) in view inside the chat
    const list = $("#lcList", stage); if (!list) return;
    const top = m.offsetTop - 50, bottom = m.offsetTop + m.offsetHeight + 16;
    if (top < list.scrollTop) list.scrollTo({ top, behavior: "smooth" });
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTo({ top: bottom - list.clientHeight, behavior: "smooth" });
  }
  function livePickMove(d) {
    const n = LV.target + d;
    if (n < 0) return; // already the oldest
    if (n >= LV.msgs.length) return livePickClose(); // Down past the newest: done
    livePickOpen(n);
  }
  function livePickDraw() { $$("#lcPick span", stage).forEach((s, i) => s.classList.toggle("is-on", i === LV.pick)); }
  function livePickClose(quiet) {
    const p = $("#lcPick", stage); if (p) p.remove(); LV.pick = -1;
    $$(".lc-msg.is-target", stage).forEach((e) => e.classList.remove("is-target"));
    const list = $("#lcList", stage); if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" }); // back to the newest
    if (!quiet) { liveFoot(); liveShow(true); }
  }
  function livePickSend() { // the sender's phone shows "Lisa reacted ❤️ to your message"
    const e = REACTS[LV.pick], msg = LV.msgs[LV.target], el = $$(".lc-msg", stage)[LV.target];
    msg.react = e; const rb = $(".lc-react", el); rb.textContent = e; rb.classList.remove("is-new"); void rb.offsetWidth; rb.classList.add("is-new");
    livePickClose(true); liveShow(true);
    liveFoot(PEOPLE[msg.by].name + " will see your " + e);
    setTimeout(() => { if (LV.pick < 0) liveFoot(); }, 3000);
  }
  function liveKey(k) { // the remote, while Live is on screen (before the player gets the key)
    if (!liveChat()) return false;
    if (LV.pick >= 0) {
      if (k === "left" || k === "right") { LV.pick = (LV.pick + (k === "right" ? 1 : REACTS.length - 1)) % REACTS.length; livePickDraw(); }
      else if (k === "ok") livePickSend();
      else if (k === "up" || k === "down") livePickMove(k === "up" ? -1 : 1);
      else if (k === "back") livePickClose();
      return true;
    }
    if (liveBlocked() || !LV.msgs.length) return false; // Up next has the keys
    if (LV.open && k === "up") { livePickOpen(); return true; }
    if (LV.open && k === "back") { liveShow(false); return true; }
    if (!LV.open && k === "up") { liveShow(true); return true; }
    return false;
  }
  // Review panel: "Live: a busy family chat" — ten messages from four people over the last few minutes, to see how a long
  // conversation reads (it scrolls; the newest stays at the bottom).
  const LIVE_BUSY = [
    ["sarah", "Mum, you're watching Christmas!", 7], ["sarah", "That was such a good day.", 7], ["ed", "Hi Lisa! Glad you're watching.", 6],
    ["tom", "Hi Nan! That's me with the star on the tree!", 5], ["tom", "I put it up all by myself", 5], ["may", "Miss you, Mum. Watching with you from Sydney.", 4],
    ["sarah", "Look at Lily's face when she opened the presents", 3], ["ed", "Best day of the year, that one.", 2],
    ["may", "We'll be there next Christmas, promise.", 1], ["sarah", "Love you, Mum ❤️", 0],
  ];
  function liveBusy() {
    if (!LIVE_ON) { simpleToast("Live is off on this TV", "Turn it on in This TV → Manage", 3200); return; }
    const fill = () => LIVE_BUSY.forEach(([by, text, min], i) => setTimeout(() => liveSay(by, text, Date.now() - min * 60000), i * 260));
    if (liveHere()) { liveBegin(); fill(); return; }
    playTimelineNow();
    setTimeout(() => { liveBegin(); setTimeout(fill, 1200); }, 1200);
  }
  function playTimelineNow() { // the review panel's Live demos: Play the timeline (Cinematic Mode) if nothing is playing
    if (current === "home") return startCinema(S.home);
    go("home"); setTimeout(() => { if (current === "home") startCinema(S.home); }, 400);
  }
  function liveDemo() { // review panel: a message from someone whose photos are on screen (starts Play the timeline if nothing is playing)
    if (!LIVE_ON) { simpleToast("Live is off on this TV", "Turn it on in This TV → Manage", 3200); return; }
    const send = () => { const who = liveSenders(), by = who[liveTurn % who.length], lines = LIVE_LINES[by]; liveSay(by, lines[Math.floor(liveTurn / who.length) % lines.length]); liveTurn++; };
    if (liveHere()) { const fresh = !$(".live-pill", stage); liveBegin(); setTimeout(send, fresh ? 1200 : 0); return; }
    playTimelineNow();
    setTimeout(() => { liveBegin(); setTimeout(send, 1500); }, 1200);
  }

  const liveRow = () => '<span class="ic"><i class="live-ic' + (LIVE_ON ? " is-on" : "") + '"></i></span><span class="row-txt">Live: Family Can Say Hi<small>When you choose to watch, they can send a message</small></span><b class="row-state">' + (LIVE_ON ? "On" : "Off") + "</b>";

  /* ================= This TV / family ================= */
  S.thistv = {
    html() {
      const fams = isCare() ? CARE_FAMILIES() : FAMILIES; // a resident can have more than one family (son's, daughter's…)
      const total = fams.reduce((s, f) => s + f.moments, 0);
      const sub = isCare() ? TV.room + DOT + TV.community + DOT + "connected " + TV.since : "Connected since " + TV.since + DOT + fams.length + " families" + DOT + total + " moments";
      // Care TV: Families on this TV, then the care home, then Manage — stacked, because a resident may have several families.
      // Down slides the page so nothing is cut off (keepInView).
      const careCard = isCare() ? '<div><p class="section-label">Care community</p><div class="fam-cards"><div class="fam fam-care" data-f data-act="community"><div class="stack"><img src="' + A("avatar-community.svg") + '" alt=""></div>' +
        '<div><div class="t-headline">' + TV.community + '</div><div class="meta">Activities team and nurses post here</div><div class="meta">Managed by the care home</div></div></div></div></div>' : "";
      return '<div class="scr">' + glows + topbar(true, false) + '<div class="page" style="display:flex;flex-direction:column;gap:80px">' +
        '<div class="head"><div class="tv-avatar"><img src="' + A("icon-tv.svg") + '" alt=""></div><div><div class="t-title">' + TV.name + '</div><div class="t-body sep" style="color:rgba(255,255,255,.78);margin-top:4px">' + sub + "</div></div></div>" +
        '<div><p class="section-label">Families on this TV</p><div class="fam-cards">' + fams.map((f, i) =>
          '<div class="fam" data-f data-act="family" data-fam="' + f.id + '"' + (i === 0 ? ' id="first"' : "") + '><div class="stack">' + f.members.map((m) => '<img src="' + PEOPLE[m[0]].avatar + '" alt="">').join("") + "</div>" +
          '<div><div class="t-headline">' + famName(f) + '</div><div class="meta">' + f.members.length + " members" + DOT + f.moments + " moments</div></div></div>").join("") + "</div></div>" + careCard +
        '<div><p class="section-label">Manage</p><div class="manage"><div class="row-btn is-switch" data-f data-act="live" id="liveRow">' + liveRow() + '</div><div class="row-btn" data-f data-act="signout"><span class="ic"><img src="' + A("icon-log-out.svg") + '" alt=""></span>Sign Out of This TV</div></div></div></div></div>';
    },
    mount() { if (this.lastFam) { const el = $('[data-fam="' + this.lastFam + '"]', stage); if (el) setFocus(el); } },
    act(a, el) {
      if (a === "family") { this.lastFam = el.dataset.fam; go("family/" + el.dataset.fam); }
      if (a === "signout") confirmSignOut();
      if (a === "live") { // Live on/off: off means nobody is told when this TV is watched, and no messages come in
        LIVE_ON = !LIVE_ON; store.set("live", LIVE_ON); el.innerHTML = liveRow();
        simpleToast(LIVE_ON ? "Live is on" : "Live is off", LIVE_ON ? "When you choose to watch, your family can say hi" : "Nobody is told when you’re watching", 3200);
      }
      if (a === "community") simpleToast(TV.community + " looks after this", "Ask the staff if something needs changing", 3200);
      if (a === "cancel") closeDialog();
      if (a === "dosignout") { closeDialog(); paired = false; store.set("paired", false); go("connect"); }
    },
    key(k) {
      if ($(".dialog-back", stage)) { if (k === "back") { closeDialog(); return true; } return; }
      if (k === "back") { this.lastFam = null; go(this.backTo || "home"); return true; } // back to the screen whose chip opened it
    },
  };
  function confirmSignOut() {
    const d = document.createElement("div");
    d.className = "dialog-back";
    d.innerHTML = '<div class="dialog"><div class="t-title">Sign out of ' + TV.name + '?</div><p class="t-body muted">Moments stop playing on this TV. Families keep everything on their phones, and can connect again with a new code.</p>' +
      '<div class="btn-row"><span class="btn" data-f data-act="cancel" id="cancel">Cancel</span><span class="btn" data-f data-act="dosignout">Sign Out</span></div></div>';
    stage.appendChild(d);
    S.thistv.returnFocus = focused;
    setFocus($("#cancel", d));
  }
  function closeDialog() { const d = $(".dialog-back", stage); if (d) d.remove(); focused = null; setFocus(S.thistv.returnFocus || $("#first", stage)); }

  S.family = {
    html(arg) {
      const f = FAMILIES.find((x) => x.id === arg) || FAMILIES[0];
      return '<div class="scr">' + glows + topbar(true, true) + '<div class="page" style="display:flex;flex-direction:column;gap:56px">' +
        '<div><div class="t-title">' + famName(f) + '</div><div class="t-body sep" style="color:rgba(255,255,255,.78);margin-top:12px">On ' + TV.name + " since " + f.since + DOT + f.members.length + " members" + DOT + f.moments + " moments</div></div>" +
        '<div><p class="section-label" style="margin-bottom:24px">Members</p><div class="people">' + f.members.map((m, i) =>
          '<div class="person" data-f' + (i === 0 ? ' id="first"' : "") + '><div class="av"><img src="' + PEOPLE[m[0]].avatar + '" alt="">' +
          (m[2] ? '<span class="crown" title="Admin"><img src="' + A("icon-crown.svg") + '" alt="Admin"></span>' : "") + "</div><div><b>" + PEOPLE[m[0]].name + "</b><span>" + m[1] + " moments</span></div></div>").join("") +
        "</div></div></div></div>";
    },
    act(a) { if (a === "thistv") go("thistv"); },
    key(k) { if (k === "back") { go("thistv"); return true; } },
  };

  /* ================= Router ================= */
  let current = null, currentRoute = "";
  let pendingToast = null;
  function connect(msg, via) {
    paired = true; store.set("paired", true);
    FIRST.via = via || "qr"; // 3 Dec (mobile contract): a scanned TV is "New TV" until it names itself; one set up from a message keeps the name the family gave it
    LSTATE.home = null;
    FIRST.t0 = performance.now(); // the phone starts sending its welcome pack now
    go("name"); // 2 Dec: Who's watching? → Home, greeting you while the moments arrive (the connected message lives on the name screen)
  }
  function go(route, replace) {
    const h = "#" + route;
    if (location.hash === h) render();
    else if (replace) { history.replaceState(null, "", h); render(); }
    else location.hash = h;
  }
  function render() {
    let [name, arg] = location.hash.replace(/^#/, "").split("/");
    name = { pair: "connect", qr: "connect", pin: "code", community: "connect", channel: "home", welcome: "arriving", premiere: "arriving" }[name] || name; // screens replaced on 19 Nov; #welcome and #premiere were merged into Home on 2 Dec
    if (!S[name]) name = "splash";
    if (screen && screen.unmount) screen.unmount();
    clearToast(); toastState.countdown = false;
    // Remember where This TV was opened from (its own family screens don't count), so Back goes there.
    if (name === "thistv" && current && current !== "thistv" && current !== "family") S.thistv.backTo = currentRoute;
    current = name; screen = S[name]; currentRoute = location.hash.replace(/^#/, "");
    stage.innerHTML = screen.html(arg);
    // 8 Dec: a page that slides (This TV, a family) sits in a window under the top bar, so as it slides up it fades out
    // there instead of running under the TeaTime logo
    $$(".scr > .page", stage).forEach((p) => { const v = document.createElement("div"); v.className = "page-view"; p.parentNode.insertBefore(v, p); v.appendChild(p); });
    focused = null;
    if (screen.mount) screen.mount(arg);
    if (!focused) { const f = $("#first", stage) || focusables()[0]; if (f) setFocus(f); }
    if (pendingToast) { simpleToast.apply(null, pendingToast); pendingToast = null; }
    markReviewNav();
    resetIdle();
  }
  // 8 Dec (May): the review panel arranged like the mobile prototype's: journey sections that fold, a count on each, a search,
  // Open All. The link for the screen you're on is marked and its section opens by itself (a screen without its own link
  // keeps the last mark).
  const reviewNav = document.querySelector(".review");
  let reviewMarked = null;
  function markReviewNav() {
    if (!reviewNav) return;
    const links = [...reviewNav.querySelectorAll(".flow-sec a")], cur = links.find((a) => a.getAttribute("href") === location.hash) || reviewMarked;
    reviewMarked = cur;
    links.forEach((a) => a.classList.toggle("is-current", a === cur));
    reviewNav.querySelectorAll(".flow-sec").forEach((s) => s.classList.toggle("has-current", !!cur && s.contains(cur)));
    const sec = cur && cur.closest(".flow-sec"), search = reviewNav.querySelector("[data-nav-search]");
    if (sec && !(search && search.value)) sec.open = true;
  }
  (function initReviewNav() {
    if (!reviewNav) return;
    const secs = [...reviewNav.querySelectorAll(".flow-sec")], search = reviewNav.querySelector("[data-nav-search]"), allBtn = reviewNav.querySelector("[data-nav-all]"), none = reviewNav.querySelector("[data-nav-none]");
    const items = (sec) => [...sec.querySelectorAll(":scope > a, :scope > button")];
    secs.forEach((sec) => { const n = items(sec).length; if (n) sec.querySelector("summary").insertAdjacentHTML("beforeend", '<span class="flow-sec-count">' + n + "</span>"); });
    const syncAll = () => { allBtn.textContent = secs.every((s) => s.open) ? "Close All" : "Open All"; };
    allBtn.addEventListener("click", () => { const open = allBtn.textContent === "Open All"; secs.forEach((s) => (s.open = open)); syncAll(); });
    secs.forEach((s) => s.addEventListener("toggle", syncAll));
    let before = null; // search: the words or the link; sections with a match open, and close again when the search is cleared
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase(); if (q && !before) before = secs.map((s) => s.open);
      let any = false;
      secs.forEach((sec, i) => {
        let hits = 0;
        items(sec).forEach((a) => { const hit = !q || (a.textContent + " " + (a.getAttribute("href") || "")).toLowerCase().includes(q); a.hidden = !hit; hits += hit; });
        const kids = items(sec).length; sec.classList.toggle("is-miss", !!q && (!kids || !hits));
        if (q) sec.open = hits > 0; else if (before) sec.open = before[i];
        if (hits) any = true;
      });
      if (!q) before = null;
      none.hidden = !q || any; syncAll();
    });
    markReviewNav();
  })();
  window.addEventListener("hashchange", render);

  /* ================= Input ================= */
  const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok", " ": "ok", Escape: "back", Backspace: "delete", GoBack: "back", BrowserBack: "back" };
  // Every way of moving (remote, keyboard, mouse wheel, trackpad, swipe) goes through input(), so they all behave the same.
  function input(k) {
    resetIdle();
    if (noteInput()) return; // the timeline was playing itself full screen: the first key only brings everything back
    if (k === "delete" && current !== "pin" && current !== "name") k = "back";
    if (liveKey(k)) return; // Live: Up reacts / opens the chat, Back hides it
    if (current === "home" && CINE.on && cineKey(k)) return; // Cinematic Mode: OK pauses, Left/Right step, Back stops
    if (screen && screen.key && screen.key(k)) return;
    if (k === "delete") k = "back";
    if (["up", "down", "left", "right"].includes(k)) moveFocus(k);
    else if (k === "ok") press(focused);
  }
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("select")) return; // the review panel's dropdown keeps its own keys
    if (screen && screen.typeChar && /^[a-z0-9 '-]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); resetIdle(); screen.typeChar(e.key, true); return; } // Who's watching?: type on a keyboard too
    const k = KEYMAP[e.key] || (/^\d$/.test(e.key) ? e.key : null);
    if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    input(k);
  });
  // Mouse wheel / trackpad: one notch or flick = one step. After a flick a trackpad keeps sending smaller and smaller deltas (inertia); those are ignored.
  const vpEl = $(".viewport");
  const WH = { acc: 0, lock: 0, last: 0, lastAbs: 0 };
  vpEl.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; // pinch-zoom
    e.preventDefault();
    const horiz = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
    let d = horiz && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) d *= 40;
    const now = performance.now(), abs = Math.abs(d);
    const inertia = now - WH.last < 120 && abs < WH.lastAbs * 0.92;
    if (now - WH.last > 250) WH.acc = 0;
    WH.last = now; WH.lastAbs = abs;
    if (now < WH.lock || inertia) return;
    WH.acc += d;
    if (Math.abs(WH.acc) < 30) return;
    const k = horiz ? (WH.acc > 0 ? "right" : "left") : WH.acc > 0 ? "down" : "up";
    WH.acc = 0; WH.lock = now + (horiz ? 140 : 260);
    input(k);
  }, { passive: false });
  // Touch: swipe like on a phone (drag up = next row, drag left = next card). A tap is still a click.
  let touch0 = null;
  vpEl.addEventListener("touchstart", (e) => { touch0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  vpEl.addEventListener("touchmove", (e) => { if (touch0) e.preventDefault(); }, { passive: false });
  vpEl.addEventListener("touchend", (e) => {
    if (!touch0) return;
    const t = e.changedTouches[0], dx = t.clientX - touch0.x, dy = t.clientY - touch0.y;
    touch0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
    e.preventDefault(); // no click after a swipe
    const across = Math.abs(dx) > Math.abs(dy), n = across ? Math.min(4, Math.round(Math.abs(dx) / 140) || 1) : 1;
    for (let i = 0; i < n; i++) input(across ? (dx < 0 ? "right" : "left") : dy < 0 ? "down" : "up");
  });
  // Hover focuses only when the mouse really moves (rows sliding under a still pointer must not steal focus).
  stage.addEventListener("mousemove", (e) => { const el = e.target.closest("[data-f]"); if (el && current !== "ambient" && !CINE.on && !el.closest(".is-away")) { if (el !== focused) noteInput(); setFocus(el); } });
  stage.addEventListener("click", (e) => {
    resetIdle();
    if (current === "ambient") return screen.click();
    if (current === "home" && CINE.on) return stopCinema(); // a click stops Cinematic Mode on this story
    const j = e.target.closest("[data-jump]");
    if (j && screen && screen.jump) return screen.jump(+j.dataset.jump);
    if (current === "home" && e.target.closest(".toast") && toastState.countdown) return playArrival();
    const el = e.target.closest("[data-f]");
    if (el) { setFocus(el); press(el); }
  });

  // 7 Dec (client feedback): 2 minutes without a key, on any screen (Home, the timeline, the rails, This TV, a player that has
  // finished or is paused) → the memory wall. Never while something plays (Cinematic Mode, a story, a memory, a moment, the
  // countdown to a new moment): the 2 minutes count from when it stops. Not before the TV is set up. ?idle=10 shortens it (review).
  const IDLE_MS = (parseFloat(q.get("idle")) || 120) * 1000;
  let lastInput = performance.now(), lastBusy = 0;
  function resetIdle() { lastInput = performance.now(); }
  function playingNow() {
    if (toastState.countdown) return true;
    if (current === "home") return CINE.on && !CINE.paused;
    if (current === "story") return !SP.paused && SP.phase !== "done";
    if (current === "play") return !PL.paused && PL.phase !== "done";
    if (current === "viewer") return !V.paused && !V.done;
    return false;
  }
  const wallRoute = () => (current === "viewer" && V.list.length ? "ambient/" + V.list[V.mi] : current === "play" && MEM[PL.id] ? "ambient/" + PL.id : "ambient");
  setInterval(() => {
    if (STILL || document.hidden || !paired || ["splash", "connect", "code", "name", "ambient"].includes(current) || $(".dialog-back", stage)) return;
    const now = performance.now();
    if (playingNow()) { lastBusy = now; return; }
    if (now - Math.max(lastInput, lastBusy) < IDLE_MS) return;
    lastInput = now; stopCinema(); go(wallRoute());
  }, 1000);
  document.addEventListener("mousemove", () => { if (current !== "ambient") resetIdle(); }, { passive: true });
  // Browsers pause a video while the page is hidden; carry on when it's back (unless the viewer paused it on purpose).
  document.addEventListener("visibilitychange", () => {
    const el = $("#vid", stage);
    if (!document.hidden && el && el.paused && current === "viewer" && !V.paused) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
  });
  setInterval(() => $$("[data-clock]", stage).forEach((el) => (el.textContent = timeLabel(new Date()) + DOT + TV.name)), 10000);

  /* ================= Review panel ================= */
  const syncUrl = () => { const p = [isCare() ? "tv=care" : "", TLV.play !== "into" ? "play=" + TLV.play : "", TLV.arrpos !== "title" ? "arr=" + TLV.arrpos : "", fewOn() ? "few=one" : "", TLV.fly !== "burst" ? "fly=" + TLV.fly : ""].filter(Boolean).join("&"); history.replaceState(null, "", location.pathname + (p ? "?" + p : "") + location.hash); }; // a copied link opens the same options
  // This TV: two side-by-side buttons, Home (Lisa's TV) and Care Home (Margaret's TV)
  const tvSeg = $("#tvkind");
  const showTv = () => $$("#tvkind [data-tv]").forEach((b) => { const on = b.dataset.tv === TV.kind; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
  if (tvSeg) {
    showTv();
    tvSeg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tv]"); if (!b || b.dataset.tv === TV.kind) return;
      TV = TVS[b.dataset.tv]; store.set("tv", TV.kind); showTv();
      Object.keys(LSTATE).forEach((k) => (LSTATE[k] = null));
      syncUrl();
      if (screen && screen.rows) rerender(); else render(); // stay on the same screen, redrawn for the other TV
    });
  }
  // Design options (29 Nov): a pill at the bottom right, under the TV (like the colour options on the mobile prototype).
  // It opens a panel above it; picking one shows it on Home straight away and the panel stays open, so you can flip through them.
  // 30 Nov: each group is a row of small buttons (short names); the picked one's description sits under them.
  // Items: [value, full name (for the pill), description, short button name].
  const OPTS = [].concat(PRINTS_ON ? [
    { key: "play", store: "tlplay", title: "How a story plays", to: "story/tl-xmas", items: [
      ["into", "Zoom into the collage", "Stories, Play the timeline and memories (not a single moment): each photo comes in full screen (portraits two or three side by side), then zooms out into its place in a collage that fills the screen; the whole collage holds at the end. Ed and Peter, 3 Dec.", "Into the collage"],
      ["prints", "Prints", "Stories, Play the timeline and memories (not a single moment): the first photo comes in full screen, the second, third… land as prints over it; a collage at the end.", "Prints"]] },
  ] : [], [
    { key: "few", store: "tlfew", title: "Stories in the last 3 months (May, 8 Dec)", to: "arriving", items: [
      ["off", "Lots of stories", "The usual first use: 100 photos, many stories over the 3 months.", "Lots"],
      ["one", "Only one story", "5 photos from one afternoon (Lily’s 6th birthday, 25 Oct), nothing else in the 3 months. One story is its own state, not a timeline: one framed print with its month and year.", "One"]] },
    { key: "fly", store: "openfly", title: "How the opening ends (client, 8 Dec)", to: "splash", items: [
      ["burst", "Burst", "The logo swells, then bursts with a flash into butterflies that fly out all round, with a shower of sparkles (2 Dec).", "Burst"],
      ["flutter", "Flutter away", "Softer: no flash. The butterflies lift off the logo one by one, beat their wings slowly and drift up and away on wandering paths; Home fades in behind them.", "Flutter"]] },
  ]); // 8 Dec (May): the Places flag badge and background removed (neither liked). 8 Dec (May): the year on the timeline chosen (Pinned left), its switch removed. 7 Dec (May): story timing chosen (8 s / 15 s), its switches removed. 3 Dec (May): the Timeline look option is gone (Playhead + Depth is the timeline), and Prints is hidden for now
  const optsEl = $("#opts"), optsPanel = $("#optsPanel");
  // 30 Nov: the pill shows one small button per group (what's picked now). A button opens just that group above it;
  // Pressing the same one again closes it (the "Design options" button that opened every group was removed 30 Nov).
  let optsOnly = null;
  function drawOpts() {
    if (!optsEl) return;
    optsEl.hidden = !OPTS.length; // nothing to choose for now: no pill under the TV
    optsPanel.innerHTML = OPTS.filter((g) => (!g.when || g.when()) && (!optsOnly || g.key === optsOnly)).map((g) => { const on = g.items.find(([v]) => v === TLV[g.key]) || g.items[0];
      return '<p class="opts-title">' + g.title + '</p><div class="opts-group" role="radiogroup" aria-label="' + g.title + '">' +
        g.items.map(([v, name, sub, short]) => '<button type="button" class="opts-chip" role="radio" title="' + esc(name + ": " + sub) + '" aria-checked="' + (TLV[g.key] === v) + '" data-opt="' + g.key + '" data-v="' + v + '">' + (short || name) + "</button>").join("") +
        '</div><p class="opts-desc">' + on[2] + "</p>"; }).join("");
    $("#optsNow").innerHTML = OPTS.filter((g) => !g.when || g.when()).map((g) => { const on = g.items.find(([v]) => v === TLV[g.key]) || g.items[0];
      const label = g.key === "photo" ? "Photo: " + on[3] : g.key === "collage" ? "Collage: " + on[3] : g.key === "look" ? "Timeline look" : g.key === "play" ? "Story: " + on[3] : g.key === "few" ? "Stories: " + on[3] : g.key === "fly" ? "Opening: " + on[3] : on[3] || on[1]; // the first button names its group (the looks are less obvious than the rest)
      return '<button type="button" class="opts-pick" data-group="' + g.key + '" aria-pressed="' + (!optsPanel.hidden && optsOnly === g.key) + '" title="' + esc(g.title + ": " + on[1]) + '">' + label + "</button>"; }).join("");
  }
  const showOpts = (on, only = null) => { if (!optsEl) return; optsOnly = on ? only : null; optsPanel.hidden = !on; optsEl.classList.toggle("is-open", on); drawOpts(); };
  if (optsEl) {
    drawOpts(); // starts closed; each button in the pill opens its own group
    $("#optsNow").addEventListener("click", (e) => { const b = e.target.closest("[data-group]"); if (!b) return; const k = b.dataset.group; showOpts(optsPanel.hidden || optsOnly !== k, k); });
    optsPanel.addEventListener("click", (e) => {
      const b = e.target.closest("[data-opt]"); if (!b) return;
      const g = OPTS.find((o) => o.key === b.dataset.opt);
      const to = g.to || "home"; if (g.filter) TLV.filter = g.filter; // a story option opens a story, the idle option opens it, the rest show Home
      if (TLV[g.key] !== b.dataset.v) { TLV[g.key] = b.dataset.v; store.set(g.store, b.dataset.v); LSTATE.home = null; syncUrl(); if (to.startsWith("story/")) playStory(to.slice(6), { route: "home", key: "home" }); else go(to); }
      else if (currentRoute !== to) { if (to.startsWith("story/")) playStory(to.slice(6), { route: "home", key: "home" }); else go(to); }
      drawOpts();
    });
    document.addEventListener("click", (e) => { if (!optsPanel.hidden && !e.composedPath().includes(optsEl)) showOpts(false); }); // a click anywhere else closes it (the path, as the row clicked was just redrawn)
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !optsPanel.hidden) { e.stopImmediatePropagation(); showOpts(false); } }, true); // Esc closes it (not Back on the TV)
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest(".review, .opts") && !e.target.closest("select,input,label") && document.activeElement && document.activeElement.blur) setTimeout(() => document.activeElement.blur(), 0);
    const b = e.target.closest("[data-sim]");
    if (b) {
      const s = b.dataset.sim;
      if (s === "paired") connect("Connected to The Johnsons", "qr");
      if (s === "newmoment") {
        if (!newMoment()) { const label = b.textContent; b.textContent = "Added to Recent (no toast off Home)"; setTimeout(() => (b.textContent = label), 2500); }
      }
      if (s === "live") liveDemo();
      if (s === "livebusy") liveBusy();
      if (s === "newmemory") { // a new memory arrives quietly: New memories rail / featured, no pop-up
        MEM["ev-tom"].hidden = false; MEM["ev-tom"].isNew = true; MEM["ev-tom"].madeAt = Date.now();
        if (screen && screen.rows) rerender();
        const label = b.textContent; b.textContent = launch ? "Made, but hidden (launch version has no AI events)" : "Added quietly to memories"; setTimeout(() => (b.textContent = label), 2500);
      }
      if (s === "kate") { // the timeline grows: a new member joins and her photos join the family's stories
        if (KATE.in) { const label = b.textContent; b.textContent = "Kate is already in"; setTimeout(() => (b.textContent = label), 2000); }
        else {
          KATE.in = true;
          if (screen && screen.rows) rerender();
          if (current === "home") simpleToast("Kate joined The Johnsons", "Her photos are now on the family timeline", 4200);
        }
      }
      if (s === "reset") { watched.clear(); store.set("watched", []); KATE.in = false; paired = false; store.set("paired", false); store.set("viewer_" + TV.kind, ""); applyViewer(); MOMENTS["m-tom-new"].hidden = true; MEM["ev-tom"].hidden = true; Object.keys(LSTATE).forEach((k) => (LSTATE[k] = null)); go("splash"); }
    }
    if (e.target.closest(".review-toggle")) { document.body.classList.add("panel-hidden"); document.body.classList.remove("panel-shown"); fit(); }
    if (e.target.closest(".review-show")) { document.body.classList.remove("panel-hidden"); document.body.classList.add("panel-shown"); fit(); }
  });

  /* ================= Fit the 1920×1080 stage to the window ================= */
  function fit() {
    const vp = $(".viewport");
    requestAnimationFrame(() => {
      const r = vp.getBoundingClientRect(), m = BARE ? 0 : 24, mb = BARE ? 0 : 72; // room under the TV for the options pill (none in ?bare)
      // Whole pixels: the screen's width and its top-left corner land exactly on pixels, so its edge is crisp and no
      // photo can bleed through a half-covered edge pixel as a thin flickering line (25 Nov).
      // Counted in the screen's real pixels (devicePixelRatio, e.g. 125% Windows scaling); width a multiple of 16 so the 16:9 height is whole too.
      const d = window.devicePixelRatio || 1, fitS = Math.min((r.width - m * 2) / 1920, (r.height - m - mb) / 1080);
      const s = (Math.floor((fitS * 1920 * d) / 16) * 16) / (1920 * d);
      stage.style.left = Math.round(((r.width - 1920 * s) / 2) * d) / d + "px";
      stage.style.top = Math.round(Math.max(m, (r.height - mb + m - 1080 * s) / 2) * d) / d + "px";
      stage.style.transform = "scale(" + s + ")";
    });
  }
  window.addEventListener("resize", fit);
  $(".viewport").addEventListener("transitionend", fit);
  fit();

  if (!location.hash) history.replaceState(null, "", "#splash");
  render();
})();
