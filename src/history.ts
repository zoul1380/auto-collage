import type { Editor } from './collage';
import { LIMITS } from './limits';
export interface History {
  past: Editor[];
  present: Editor;
  future: Editor[];
}
export type Action =
  { type: 'set'; value: Editor } | { type: 'add-photo'; id: string } | { type: 'undo' | 'redo' };
export function historyReducer(state: History, action: Action): History {
  if (action.type === 'set' || action.type === 'add-photo')
    return {
      past: [...state.past.slice(-(LIMITS.history - 1)), state.present],
      present:
        action.type === 'set'
          ? action.value
          : { ...state.present, ids: [...state.present.ids, action.id] },
      future: [],
    };
  if (action.type === 'undo' && state.past.length)
    return {
      past: state.past.slice(0, -1),
      present: state.past[state.past.length - 1],
      future: [state.present, ...state.future],
    };
  if (action.type === 'redo' && state.future.length)
    return {
      past: [...state.past, state.present],
      present: state.future[0],
      future: state.future.slice(1),
    };
  return state;
}
