---
name: pick-a-door
description: Makes a sleek, scroll-animated personal website (portfolio, resume or CV site) from someone's CV or a short chat. Use when a person wants a personal website, portfolio, online resume or link page, uploads a CV and wants it turned into a site, or wants to change a site made with Pick a Door. Thirty finished designs, from sleek and professional to playful and lofi. Claude writes only one small file of words, so it costs very few tokens.
---

# Pick a Door

Thirty finished websites share one small content file, `me.js`. You write the words, `make.py` builds one self-contained `index.html`. The sites already work on phones, respect reduced motion, print cleanly, and keep any sound off by default.

**Do not open or edit anything in `sites/`, and do not open `core.js` or `kit.js`.** They are finished and large. Reading them wastes the person's tokens.

**No way to run Python here, or they just want something to share right now?** Follow `llms.txt` in this folder instead: you reply with one long line, they paste it into the front page, and it becomes the website.

## Make a site

1. **Get the facts.** Read the CV if there is one. If there is none, or it says nothing human, ask up to five short questions in one message, for example: What do you do, in words a child would get? Which three to six moments got you here? What have you made? One small true thing people do not know? Who should write to you, and where? Do not ask for what you already have.
2. **Pick the design.** If they have not chosen, suggest two that suit them, with a reason of a few words each, and go with your first pick unless they object. Start from the sleek ones unless they ask for something playful.
   - Sleek: `engraved` name cut from ruled lines, `both-sides` record and story with an edge to drag, `still` words under water, `meridian` globe (people who moved), `dial` radio dial (many jobs), `lens` one list (recruiters in a hurry), `inscription` cut in stone, `weight` heavier the longer you stayed, `relief` mountains (long careers), `depth` pulling focus, `ask` a lit box visitors can question, `vista` a mountain lake from dawn to night, `rooms` a building at night with a lit room for each year, `current` white cards on moving colour
   - Lively: `deep-dive` submarine, `midnight` fireworks, `issue-one` comic, `in-bloom` flowers, `pixel-quest` platform game, `side-a` record player, `rare-pulls` trading cards, `open-road` coast drive, `small-museum` gallery walk, `pop-up` paper book
   - Minimal: `say-more` only words, `one-line` pen drawing, `shadow-play` light and shadow
   - Lofi, with soft music: `up-late` rainy window and cat, `slow-train` dusk stations, `koi-pond` koi and lotus
3. **Write their words** to a new file in the working folder, such as `me.js`, in the shape below. Do not overwrite the `me.js` that ships here, it is the example.
4. **Build.** `python3 <this folder>/make.py lens --me me.js --out index.html`. It prints notes on anything too long or too private. Fix those, build again.
5. **Hand over** `index.html`, and keep `me.js` beside it. Say which facts you left out or were unsure of. If they want it online, publish that file as it is: as an artifact if you can, or on any static host.

## The shape

```js
window.ME = {
  "name": "Their Name",
  "role": "What they do",
  "place": "City, Country",
  "hello": "One short sentence only they could say.",
  "stops": [
    { "when": "2015 to 2019", "where": "City", "title": "School or company", "say": "A few words on what they did.",
      "wins": ["One good fact"], "url": "", "at": [41.15, -8.61] }
  ],
  "made": [{ "name": "Its name", "say": "What it is.", "url": "https://example.com" }],
  "love": ["A book", "A film"],
  "secrets": ["One small true thing."],
  "links": [{ "label": "LinkedIn", "url": "https://example.com" }],
  "ask": { "line": "Say hello.", "label": "My website", "url": "https://example.com" },
  "accent": ""
};
```

Strict JSON inside the braces. Only `name` is required, leave out what you do not know. `accent` is an optional hex colour, best left out. `at` is latitude and longitude, used only by `meridian`, which already knows more than 150 large cities by name. `secrets` and `love` are the small things visitors find by playing.

## The words

- **Facts only.** Never invent a job, date, number, award, link or memory. Leave a gap and say so.
- First person, short plain words, the way they talk. No buzzwords, no long dashes.
- Keep it short. These designs look best with few words, see `me.js`.
- `hello`: one human sentence only they could say, 15 words at most, never starting with a job title.
- `stops`: 3 to 8, oldest first. `title` is the school or company, up to 5 words. `say` up to 15 words. `wins`: up to 3 short facts, or none, numbers only if the person gave them.
- `made` up to 4, `love` up to 5, `secrets` up to 3 (small, harmless, true).
- Everything becomes public. Leave out phone numbers, home address and other people's names. Ask before using an email address.

## Change a site

Edit only the lines of `me.js` that change, then run step 4 again. To switch design, run it with another door. If the person has only the finished `index.html`, their words are the `window.ME = { ... };` block near the end: search for it, copy it to `me.js`, do not read the rest. They can also edit without any AI by opening `index.html` of this project and dropping their file in.

If they ask for something the words cannot do, say it is a change to the design itself and will use more tokens, then edit that one site's file.
