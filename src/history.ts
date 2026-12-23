import type {Event, Change} from './proposal.ts';

export type Entry = Readonly<Change & {action: 'apply' | 'undo'; revision: number}>;
export function record(event: Event, change: Change, action: Entry['action']): Entry {
  if (event.version !== change.version || event.id !== change.id ||
      event.time !== change.before) throw Error('Conflict');
  event.time = change.after;
  event.version++;
  return Object.freeze({...change, action, revision: event.version});
}
