import type {Change} from './proposal.ts';

// Object identity binds a decision to exactly one immutable proposal in this process.
export function reviews() {
  const decisions = new WeakMap<Change, boolean>();
  function decide(change: Change, approve: boolean) {
    if (decisions.has(change)) throw Error('Already reviewed');
    decisions.set(change, approve === true);
  }
  function approved(change: Change) { return decisions.get(change) === true; }
  return {decide, approved};
}
