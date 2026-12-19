import { useEffect, useSyncExternalStore } from 'react';
import { routineStore } from '../services/routineStore';

export function useRoutineCollection() {
  const repository = routineStore;
  const state = useSyncExternalStore(repository.subscribe, repository.getSnapshot, repository.getSnapshot);
  useEffect(() => { repository.hydrate(); }, [repository]);
  return { ...state, ...repository };
}
