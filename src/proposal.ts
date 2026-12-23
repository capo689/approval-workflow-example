export type Event = { id: string; title: string; time: string; version: number };
export type Request = { id: string; field: string; value: string; version: number };
export type Change = Readonly<{ id: string; before: string; after: string; version: number }>;

export function propose(events: Event[], request: Request): Change {
  if (Object.keys(request).sort().join(',') !== 'field,id,value,version' ||
      request.field !== 'time') throw Error('Only a time change is allowed');
  const matches = events.filter(e => e.id === request.id);
  if (matches.length !== 1) throw Error('Unknown or ambiguous event');
  const event = matches[0];
  if (event.version !== request.version) throw Error('Stale proposal');
  if (typeof request.value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(request.value) ||
      request.value === event.time) throw Error('Invalid or unchanged time');
  return Object.freeze({id: event.id, before: event.time, after: request.value, version: event.version});
}
