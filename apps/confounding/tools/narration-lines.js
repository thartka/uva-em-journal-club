/**
 * Prints every line of the film's narration as a JSON list, in the order it is spoken.
 * Run from apps/confounding:  node tools/narration-lines.js
 * make-narration.py uses this to know which audio clips to make.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// The film's scripts expect a browser. Listing the acts touches none of it, so empty stand-ins are enough.
const page = { console, window: {}, document: {}, performance, localStorage: { getItem: () => null } };
vm.createContext(page);
['common.js', 'quiz.js', 'film-kit.js', 'film-art.js', 'film-scenes.js'].forEach(file => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), page, { filename: file });
});

const lines = [];
vm.runInContext('FilmScenes.acts()', page).forEach(act => {
    // A stop speaks before the line that follows it at the same moment
    const spoken = (act.gates || []).filter(g => g.say).map(g => ({ t: g.t, first: 0, text: g.say }))
        .concat((act.voice || []).map(([t, text]) => ({ t, first: 1, text })));
    spoken.sort((a, b) => a.t - b.t || a.first - b.first).forEach(s => lines.push(s.text));
});
process.stdout.write(JSON.stringify(lines, null, 1));
