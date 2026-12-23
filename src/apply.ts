import {propose, type Event, type Change, type Request} from './proposal.ts';
import {reviews} from './review.ts';
import {record, type Entry} from './history.ts';

export function schedule(seed: Event[]) {
  const events = structuredClone(seed);
  const proposals = new WeakSet<Change>();
  const receipts = new WeakMap<Change, Entry>();
  const reversals = new WeakMap<Entry, Entry>();
  const entries: Entry[] = [];
  const review = reviews();
  function proposeTime(request: Request) {
    const change = propose(events, request);
    proposals.add(change);
    return change;
  }
  function decide(change: Change, approval: boolean) {
    if (!proposals.has(change)) throw Error('Unknown proposal');
    review.decide(change, approval);
  }
  function apply(change: Change) {
    if (!review.approved(change)) throw Error('Approval required');
    const existing = receipts.get(change);
    if (existing) return existing;
    const event = events.find(e => e.id === change.id)!;
    const receipt = record(event, change, 'apply');
    receipts.set(change, receipt);
    entries.push(receipt);
    return receipt;
  }
  function undo(receipt: Entry) {
    if (!entries.includes(receipt) || receipt.action !== 'apply') throw Error('Unknown receipt');
    const existing = reversals.get(receipt);
    if (existing) return existing;
    const event = events.find(e => e.id === receipt.id)!;
    const reverse = record(event, {id: event.id, before: receipt.after,
      after: receipt.before, version: receipt.revision}, 'undo');
    reversals.set(receipt, reverse);
    entries.push(reverse);
    return reverse;
  }
  return {proposeTime, decide, apply, undo, history: () => entries.slice(),
    snapshot: () => structuredClone(events)};
}
