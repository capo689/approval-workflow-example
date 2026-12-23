import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule} from '../src/apply.ts';
import events from '../fixtures/events.json' with {type:'json'};
import requests from '../fixtures/requests.json' with {type:'json'};
const [initial, other, revised] = requests;

test('invalid and ambiguous requests cannot mutate the schedule', () => {
  const board = schedule(events);
  for (const edit of [{value:'24:00'}, {value:'18:75'}, {field:'title'}, {id:'unknown'},
                      {version:0}, {value:'18:00'}, {extra:'another field'}]) {
    assert.throws(() => board.proposeTime({...initial, ...edit}));
  }
  assert.throws(() => schedule([...events, ...events]).proposeTime(initial), /ambiguous/);
  assert.deepEqual(board.snapshot(), events);
});

test('approval is explicit and rejection is final', () => {
  const b = schedule(events);
  const p = b.proposeTime(initial);
  assert.throws(() => b.apply(p), /Approval/);
  b.decide(p, false);
  assert.throws(() => b.apply(p), /Approval/);
  assert.throws(() => b.decide(p, true), /reviewed/);
  assert.deepEqual(b.history(), []);
});

test('a copied or edited proposal has no approval', () => {
  const b = schedule(events);
  const p = b.proposeTime(initial);
  b.decide(p, true);
  assert.ok(Object.isFrozen(p));
  assert.throws(() => b.apply({...p, after:'19:30'}), /Approval/);
  assert.throws(() => b.decide({...p}, true), /Unknown/);
  assert.throws(() => b.apply(b.proposeTime(other)), /Approval/);
});

test('submitting twice writes once and undo advances the version', () => {
  const b = schedule(events);
  const p = b.proposeTime(initial);
  b.decide(p, true);
  const receipt = b.apply(p);
  assert.equal(b.snapshot()[0].time, '18:30');
  assert.equal(b.apply(p), receipt);
  assert.equal(b.history().length, 1);
  const undo = b.undo(receipt);
  assert.equal(b.undo(receipt), undo);
  assert.equal(b.apply(p), receipt);
  assert.equal(b.history().length, 2);
  assert.deepEqual(b.snapshot(), [{...events[0],version:3}]);
  assert.deepEqual(schedule(events).snapshot(), events);
});

test('concurrent edit stops stale apply and later edit stops stale undo', () => {
  const b = schedule(events);
  const p = b.proposeTime(initial);
  const q = b.proposeTime(other);
  b.decide(p, true);
  b.decide(q, true);
  const earlier = b.apply(q);
  assert.throws(() => b.apply(p), /Conflict/);
  assert.equal(b.snapshot()[0].time, '18:15');
  const fresh = b.proposeTime(revised);
  b.decide(fresh, true);
  const current = b.apply(fresh);
  assert.throws(() => b.undo(earlier), /Conflict/);
  assert.throws(() => b.undo({...current}), /Unknown/);
  assert.equal(b.snapshot()[0].time, '18:30');
  b.undo(current);
  assert.equal(b.snapshot()[0].time, '18:15');
});
