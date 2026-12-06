import { createRoutineRepository } from './routines';
import { KEYS, loadJSONStrict, saveJSONStrict } from './storage';
import { uid } from '../utils/dates';

// React UI and Android Headless JS share this repository and its write queue.
// Creating a second cached repository can overwrite completions with old data.
export const routineStore = createRoutineRepository({
  read: () => loadJSONStrict(KEYS.routines),
  write: (items) => saveJSONStrict(KEYS.routines, items),
  createId: () => uid('routine'),
});
