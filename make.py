#!/usr/bin/env python3
"""Pick a Door: turn me.js into one finished website file.

  python3 make.py                    list the doors
  python3 make.py check              check your words, build nothing
  python3 make.py koi-pond           build out/index.html
  python3 make.py all                build every door into out/<door>/index.html
  python3 make.py zip                pack the skill for uploading to Claude
  python3 make.py recipe             copy llms.txt into the README, after you edit it

Options: --me FILE (default me.js next to this script), --out FILE
Needs nothing but Python 3."""
import base64, html, json, pathlib, re, sys, urllib.parse, zipfile

HERE = pathlib.Path(__file__).resolve().parent
DOORS = {
    "Sleek": {
        "ask": "your name lit from behind one box, visitors ask and it answers in your words",
        "vista": "your name between mountains on a lake, one day passes from first light to night",
        "rooms": "a building at night, every letter of your name is a lit room, walk into the years",
        "current": "white cards in a wind of colour, wider the longer you stayed",
        "engraved": "your name cut from ruled lines, like a banknote",
        "both-sides": "the record and the story, back to back, with an edge to drag",
        "still": "words under clear water, scroll stirs it, stop and they settle",
        "meridian": "a glass globe that turns to each place you have lived",
        "dial": "a career printed around one large radio dial",
        "lens": "everything on one screen, the line you are on opens",
        "inscription": "cut into pale stone, the light follows the hand",
        "weight": "full width type, heavier the longer you stayed",
        "relief": "a mountain range in contour lines, one peak for each stop",
        "depth": "one long lens, scrolling pulls the focus",
    },
    "Lively": {
        "deep-dive": "a small submarine sinks through your story",
        "midnight": "every stop is a firework to light over a city",
        "issue-one": "your life as a comic book",
        "in-bloom": "one vine, a flower for every stop",
        "pixel-quest": "a small platform game",
        "side-a": "a record, each stop adds an instrument",
        "rare-pulls": "rip a foil pack, your jobs are trading cards",
        "open-road": "drive the coast, read the road signs",
        "small-museum": "walk past paintings made from your words",
        "pop-up": "a paper pop-up book",
    },
    "Minimal": {
        "say-more": "only words, a page that answers when asked",
        "one-line": "one pen line that draws itself",
        "shadow-play": "white shapes, one light, hidden pictures",
    },
    "Lofi": {
        "up-late": "rain on the window, a lamp, a sleeping cat, soft music",
        "slow-train": "a window seat at dusk, stations to stamp, soft music",
        "koi-pond": "feed the koi, open the lotus, soft music",
    },
}
ALL = {k: v for group in DOORS.values() for k, v in group.items()}
FIELDS = {"name", "role", "place", "hello", "now", "accent", "stops", "made", "love", "secrets", "links", "ask", "note"}
INNER = {"stops": {"when", "where", "title", "say", "wins", "url", "at"}, "made": {"name", "say", "url", "when"}, "links": {"label", "url"}}


def stop(message):
    sys.exit("Stopped: " + message)


def read(path):
    if not path.exists():
        stop(f"I cannot find {path}.")
    text = path.read_text(encoding="utf-8")
    start = text.find("window.ME")
    start = text.find("{", max(start, 0))
    end = text.rfind("}")
    if start < 0 or end < start:
        stop(f"{path.name} has no {{ ... }} in it.")
    try:
        me = json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        line = text[:start].count("\n") + e.lineno
        stop(f"{path.name}, line {line}: {e.msg}. Look for a missing comma, or an extra one before a closing bracket.")
    if not isinstance(me, dict) or not str(me.get("name") or "").strip():
        stop(f'{path.name} needs at least a "name".')
    return me


def check(me):
    """Things that still work but read badly, or that you may not want in public."""
    notes, count = [], lambda t: len(str(t or "").split())
    for k in me:
        if k not in FIELDS:
            notes.append(f'"{k}" is not a field any site shows.')
    if not me.get("hello"):
        notes.append('"hello" is empty. It is the first thing people read.')
    if count(me.get("hello")) > 25:
        notes.append(f'"hello" has {count(me["hello"])} words. 25 or fewer reads better.')
    if not (me.get("ask") or {}).get("url") and not me.get("links"):
        notes.append("There is no link, so nobody can write back.")
    for k, allowed in INNER.items():
        for i, item in enumerate(me.get(k) or [], 1):
            if not isinstance(item, dict):
                notes.append(f"{k} {i} should be a {{ ... }} with fields in it.")
                continue
            name = item.get("title") or item.get("name") or item.get("label") or f"number {i}"
            at = item.get("at")
            if k == "stops" and at and not (isinstance(at, list) and len(at) == 2 and all(isinstance(n, (int, float)) for n in at) and abs(at[0]) <= 90 and abs(at[1]) <= 180):
                notes.append(f'{k}, {name}: "at" should look like [41.15, -8.61], latitude first.')
            for f in item:
                if f not in allowed:
                    notes.append(f'{k}, {name}: "{f}" is not a field any site shows.')
            if count(item.get("say")) > 30:
                notes.append(f'{k}, {name}: "say" has {count(item["say"])} words. 28 or fewer fits every door.')
            if k == "stops" and not item.get("title"):
                notes.append(f"{k} {i} has no title.")
    if len(me.get("stops") or []) > 9:
        notes.append(f'{len(me["stops"])} stops is a long walk. 3 to 8 is best.')
    if me.get("accent") and not re.fullmatch(r"#[0-9a-fA-F]{6}", str(me["accent"])):
        notes.append('"accent" should look like "#d62f62".')
    words = json.dumps({k: v for k, v in me.items() if k != "links"}, ensure_ascii=False)
    if re.search("[\u2013\u2014]", words):
        notes.append("There are long dashes in the text. Full stops and commas sound more like a person.")
    if re.search(r"(?<![\d/.=-])\+?\(?\d[\d ().-]{8,}\d(?![\d/])", re.sub(r'https?://[^"]+', "", words)):
        notes.append("That looks like a phone number. Everything in this file will be public.")
    if re.search(r"[\w.+-]+@[\w-]+\.\w+", json.dumps(me)):
        notes.append("There is an email address in here. It will be public.")
    return notes


def plain(me):
    """The words without the show, for browsers and robots that run no scripts."""
    e, out = lambda t: html.escape(str(t or "")), []
    out.append(f"<h1>{e(me['name'])}</h1>")
    out += [f"<p>{e(me[k])}</p>" for k in ("role", "hello") if me.get(k)]
    for s in me.get("stops") or []:
        out.append(f"<h2>{e(s.get('title') or s.get('where'))}</h2><p>{e(', '.join(filter(None, [s.get('when'), s.get('where')])))}</p><p>{e(s.get('say'))}</p>")
    for s in me.get("made") or []:
        out.append(f"<h2>{e(s.get('name'))}</h2><p>{e(s.get('say'))}</p>")
    return "".join(out)


def build(door, me):
    page = (HERE / "sites" / door / "index.html").read_text(encoding="utf-8")
    core = "core.js" if "../../core.js" in page else "kit.js"
    kit = (HERE / core).read_text(encoding="utf-8")
    font = lambda m: "data:font/woff2;base64," + base64.b64encode((HERE / "fonts" / m[1]).read_bytes()).decode()
    page = re.sub(r"\.\./\.\./fonts/([\w-]+\.woff2)", font, page)
    e, about = lambda t: html.escape(str(t)), me.get("hello") or me.get("role") or "Personal website"
    tint = me["accent"] if re.fullmatch(r"#[0-9a-fA-F]{6}", str(me.get("accent") or "")) else "#2b1535"
    icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="{tint}"/><text x="16" y="23" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="20" fill="#fff">{e(str(me["name"]).strip()[0])}</text></svg>'
    head = f'<title>{e(me["name"])}</title>\n<meta name="description" content="{e(about)}">\n<meta property="og:title" content="{e(me["name"])}">\n<meta property="og:description" content="{e(about)}">\n<link rel="icon" href="data:image/svg+xml,{urllib.parse.quote(icon)}">'
    words = json.dumps(me, ensure_ascii=False, indent=1).replace("<", "\\u003c")
    page = re.sub(r"<title>[^<]*</title>", lambda m: head, page, count=1)
    for old, new in [
        ('<html lang="en">', '<html lang="en" data-built>'),
        ("<body>", f"<body>\n<noscript>{plain(me)}</noscript>"),
        (f'<script src="../../{core}"></script>', "<script>\n" + kit.replace("</script", "<\\/script") + "</script>"),
        ('<script src="../../me.js"></script>', f"<script>\n/* Your words. To change them, edit me.js and run make.py again, or drop this file into Pick a Door. */\nwindow.ME = {words};\n</script>"),
    ]:
        if old not in page:
            stop(f"sites/{door}/index.html has changed shape, {old} is missing.")
        page = page.replace(old, new, 1)
    return page


def main():
    args, me_file, out = sys.argv[1:], HERE / "me.js", None
    for flag in ("--me", "--out"):
        if flag in args:
            i = args.index(flag)
            if i + 1 >= len(args):
                stop(f"{flag} needs a file name after it.")
            value = pathlib.Path(args[i + 1])
            del args[i:i + 2]
            if flag == "--me":
                me_file = value
            else:
                out = value
    if not args or args[0] in ("list", "-h", "--help"):
        print(__doc__)
        for group, doors in DOORS.items():
            print(f"\n{group}")
            for k, v in doors.items():
                print(f"  {k:<14}{v}")
        return
    door = args[0].lower()
    if door == "zip":
        target = out or HERE / "out" / "pick-a-door.zip"
        target.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as z:
            for name in ("SKILL.md", "llms.txt", "LICENSE", "make.py", "me.js", "core.js", "kit.js", "fonts", "sites"):
                p = HERE / name
                for f in sorted(p.rglob("*")) if p.is_dir() else [p]:
                    if f.is_file():
                        z.write(f, pathlib.Path("pick-a-door") / f.relative_to(HERE))
        print(f"Packed {target} ({target.stat().st_size // 1024} KB)")
        return
    if door == "recipe":
        readme, words = HERE / "README.md", (HERE / "llms.txt").read_text(encoding="utf-8").strip()
        old = readme.read_text(encoding="utf-8")
        new = re.sub(r"(<!-- recipe:[^\n]*\n```text\n).*?(\n```\n<!-- /recipe -->)", lambda m: m[1] + words + m[2], old, count=1, flags=re.S)
        if new != old:
            readme.write_text(new, encoding="utf-8")
        print("README updated." if new != old else "README already has the same recipe.")
        return
    if door not in ALL and door not in ("all", "check"):
        stop(f"there is no door called {door}. Run python3 make.py to see them all.")
    me = read(me_file)
    for note in check(me):
        print("Note:", note)
    if door == "check":
        print(f"{me['name']}: {len(me.get('stops') or [])} stops, {len(me.get('made') or [])} made. Ready to build.")
        return
    for d in ALL if door == "all" else [door]:
        target = (HERE / "out" / d / "index.html") if door == "all" else out or HERE / "out" / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(build(d, me), encoding="utf-8")
        print(f"Built {target} ({target.stat().st_size // 1024} KB, one file, nothing else needed)")


if __name__ == "__main__":
    main()
