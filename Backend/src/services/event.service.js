export class EventCodeConflictError extends Error {
  constructor(eventCode) {
    super(`Event code "${eventCode}" already exists`);
    this.name = "EventCodeConflictError";
  }
}

export const createEvent = async (event, eventRepository) => {
  if (await eventRepository.existsByEventCode(event.eventCode)) {
    throw new EventCodeConflictError(event.eventCode);
  }

  return eventRepository.create(event);
};
