import {schedule} from '../src/apply.ts';
import events from '../fixtures/events.json' with {type:'json'};
import requests from '../fixtures/requests.json' with {type:'json'};

const board = schedule(events);
const first = board.proposeTime(requests[0]);
console.log('Coordinator proposes', first);
board.decide(first, true);
const concurrent = board.proposeTime(requests[1]);
board.decide(concurrent, true);
console.log('Second coordinator publishes first', board.apply(concurrent));
try {
  board.apply(first);
} catch (error) {
  if (!(error instanceof Error) || error.message !== 'Conflict') throw error;
  console.log('Conflict. Keep the newer time and request fresh review.');
}
const revised = board.proposeTime(requests[2]);
console.log('Review the updated difference', revised);
board.decide(revised, true);
const receipt = board.apply(revised);
console.log('Published', board.snapshot());
console.log('Retry returns original receipt:', board.apply(revised) === receipt);
board.undo(receipt);
console.log('Undo restores the time seen during the second review', board.snapshot());
console.table(board.history());
