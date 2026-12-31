/* The wall: thirty finished sites, five to a row. Names and one line each, nothing about you lives here. */
const DOORS = [
  ['relief', 'Relief', 'A mountain for every stop.'],
  ['vista', 'Vista', 'Your name between mountains, for one day.'],
  ['dial', 'Dial', 'A career around one large radio dial.'],
  ['pixel-quest', 'Pixel Quest', 'A small platform game. You are the hero.'],
  ['koi-pond', 'Koi Pond', 'Feed the koi. Let the lotus open.'],

  ['current', 'Current', 'White cards in a wind of colour.'],
  ['weight', 'Weight', 'Heavier the longer you stayed.'],
  ['rooms', 'Rooms', 'Every letter is a lit room. Walk in.'],
  ['open-road', 'Open Road', 'Drive the coast and read the road signs.'],
  ['meridian', 'Meridian', 'A globe that turns to where you were.'],

  ['ask', 'Ask', 'One lit box. It answers in your words.'],
  ['small-museum', 'Small Museum', 'Walk past paintings made from your words.'],
  ['midnight', 'Midnight', 'Every stop is a firework you get to light.'],
  ['still', 'Still', 'Words under water. Stop, and they settle.'],
  ['slow-train', 'Slow Train', 'A window seat at dusk. Stamp your book.'],

  ['rare-pulls', 'Rare Pulls', 'Rip the pack open. Your jobs are the cards.'],
  ['engraved', 'Engraved', 'Cut from ruled lines, like a banknote.'],
  ['deep-dive', 'Deep Dive', 'A small submarine sinks through your story.'],
  ['inscription', 'Inscription', 'Cut in stone. The light follows you.'],
  ['up-late', 'Up Late', 'Rain, a lamp, a sleeping cat.'],

  ['both-sides', 'Both Sides', 'The record and the story, back to back.'],
  ['side-a', 'Side A', 'Each stop adds an instrument to your song.'],
  ['depth', 'Depth', 'One long lens. Scroll pulls the focus.'],
  ['in-bloom', 'In Bloom', 'One vine, and a flower for every stop.'],
  ['lens', 'Lens', 'One list. The line you are on opens.'],

  ['issue-one', 'Issue One', 'Your life so far, drawn as a comic.'],
  ['shadow-play', 'Shadow Play', 'White shapes, one light, hidden pictures.'],
  ['pop-up', 'Pop-Up', 'A paper book. Scroll and the page folds up.'],
  ['one-line', 'One Line', 'One pen line that draws itself as you scroll.'],
  ['say-more', 'Say More', 'Only words. Ask, and it says more.'],
].map(([id, name, say]) => ({ id, name, say }));
