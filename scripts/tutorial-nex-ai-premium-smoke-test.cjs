const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const onboarding = read('src/screens/OnboardingScreen.js');
const demos = read('src/components/onboarding/TutorialDemos.js');
const guide = read('src/services/tutorialGuide.js');
const nexAi = read('src/screens/NexAiPreviewScreen.js');

assert.equal((guide.match(/key: '/g) || []).length, 5, 'NVP-06 must preserve exactly five tutorial stages.');
assert.match(onboarding, /useWindowDimensions/);
assert.match(onboarding, /compactWidth/);
assert.match(onboarding, /accessibilityRole="progressbar"/);
assert.match(onboarding, /animated: !reduceMotion/);
assert.match(onboarding, /NEX_saludando_01\.png/);
assert.match(onboarding, /NEX_celebrando_04\.png/);
assert.match(onboarding, /accessible=\{!item\.decorative\}/, 'Decorative Nex character art must stay out of TalkBack.');
assert.match(onboarding, /resizeMode=\{item\.decorative \? 'contain' : 'cover'\}/, 'Character poses must preserve their proportions.');
assert.match(onboarding, /label=\{last \? \(firstRun \? 'Finalizar'/, 'The final action must be explicit.');
assert.doesNotMatch(onboarding, /AsyncStorage|saveValue|createRoutine|addNote|updateSettings/);

for (const marker of ['Ahora', 'Después', 'NOTA', 'LISTA', 'Evento', 'Clase', 'Cumpleaños']) {
  assert.ok(demos.includes(marker), `The isolated tutorial demos must reflect the current ${marker} hierarchy.`);
}
assert.match(demos, /colors\.mint/);
assert.match(demos, /colors\.amber/);
assert.match(demos, /colors\.coral/);
assert.doesNotMatch(demos, /AsyncStorage|saveValue|createRoutine|addNote|updateSettings|scheduleNotification/);

assert.match(nexAi, /Disponible en una versión futura/);
assert.match(nexAi, /Organización/);
assert.match(nexAi, /Privacidad/);
assert.match(nexAi, /Principalmente local/);
assert.match(nexAi, /accessibilityRole="image"/);
assert.match(nexAi, /no inicia conversaciones/);
assert.match(nexAi, /no se conecta a servicios externos/);
assert.doesNotMatch(nexAi, /TextInput|PrimaryButton|TextButton|chat|Gemma|fetch\(|axios|WebSocket/);

console.log('tutorial-nex-ai-premium-smoke-test: NVP-06 visual, safety and accessibility contracts verified');
