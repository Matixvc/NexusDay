const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const home = read('src/screens/HomeScreen.js');
const daySections = read('src/screens/home/DaySections.js');
const notes = read('src/screens/NotesScreen.js');
const calendar = read('src/screens/CalendarScreen.js');
const settings = read('src/screens/SettingsScreen.js');
const routines = read('src/screens/RoutinesScreen.js');
const primitives = read('src/components/ui/primitives.js');

assert.match(home, /<DayAtAGlance/);
assert.match(daySections, /accessibilityLabel=\{items\.map/);
assert.doesNotMatch(daySections, /glanceValue[^\n]*numberOfLines/);
assert.match(notes, /checkProgressTrack/);
assert.match(notes, /summary\.done}\/\{summary\.total/);
assert.match(calendar, /dayBreakdown/);
assert.match(calendar, /cumples/);
assert.match(settings, /surfaceRow: \{ flexDirection: 'row', flexWrap: 'wrap'/);
assert.match(routines, /progressPercent/);
assert.match(primitives, /flexBasis: 104/);

console.log('visual-04-polish-smoke-test: lectura inmediata, progreso y adaptación verificados');
