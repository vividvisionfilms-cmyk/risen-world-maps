/* RISEN WORLD MAPS · EVENT PINS — the one list every RISEN game reads.
   Edit this by hand, or open "RISEN WORLD MAPS.html", switch on DROP PINS, click the map or a globe, fill in the box, then
   EXPORT pins.js and put the file back here (then rebuild the games so they pick it up).
   Each pin:
     era:   '9180' (the Earth globe + the Mid City Realm map) or '8080' (the Seven Kingdoms)
     x, y:  where it sits on the 9180 realm map (0–1 across, 0–1 down)  — OR —  lat, lon: where it sits on that era's globe (radians)
     type:  'story' | 'event' | 'open-world' | 'kingdom' | 'note'
     games: which games show it: '8080' (RISEN 8080), 'ringcity' (Mystery of the Ring City), or 'all'
     name, note: the label and a line about what happens there */
window.RISEN_PINS = {
  '9180': [
    { id: 'p1-badlands', name: 'Red-rock badlands · Level 1', type: 'story', games: ['8080'], x: 0.80, y: 0.57, note: 'RISEN 8080 Part One: the WHABOOM landing, the Atmosphere Separator' },
    { id: 'p1-museum', name: 'The Forbidden Museum', type: 'story', games: ['8080'], x: 0.86, y: 0.52, note: 'Guardian Hall, the crystal crypt, the biocron ambush' },
    { id: 'p1-chase', name: 'Burn Boot chase', type: 'story', games: ['8080'], x: 0.62, y: 0.16, note: 'Above the Sky Ring under the red sky' },
    { id: 'p1-outskirts', name: 'Mid-City outskirts · Grandma’s house', type: 'story', games: ['8080'], x: 0.40, y: 0.20, note: 'Roscar and Nova come home on foot' },
    { id: 'p1-flat', name: 'Treeline Flats', type: 'story', games: ['8080'], x: 0.17, y: 0.25, note: 'Asura and Nova’s treehouse flat, the next morning' },
    { id: 'rc-ringcity', name: 'The Ring City · Mystery of the Ring City', type: 'story', games: ['ringcity'], x: 0.50, y: 0.11, note: 'Part One: Wandering Beyond the Wall' },
  ],
  '8080': [],
};
