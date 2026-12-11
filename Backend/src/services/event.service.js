export class EventCodeConflictError extends Error {
  constructor(eventCode) {
    super(`Event code "${eventCode}" already exists`);
    this.name = "EventCodeConflictError";
    this.statusCode = 409;
  }
}

export class EventServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "EventServiceError";
    this.statusCode = statusCode;
  }
}

const EVENT_FIELDS = new Set([
  "eventCode",
  "name",
  "venue",
  "category",
  "startsAt",
  "ticketPrice",
  "availableSeats",
]);

const isDuplicateCodeError = (error) => (
  error && error.code === 11000 && error.keyPattern?.eventCode
);

const normalizeEventFields = (input, partial = false) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new EventServiceError("Event details are required", 400);
  }

  const fields = {};
  for (const [key, value] of Object.entries(input)) {
    if (!EVENT_FIELDS.has(key)) {
      continue;
    }

    if (["eventCode", "name", "venue", "category"].includes(key)) {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 200) {
        throw new EventServiceError(`Valid ${key} is required`, 400);
      }
      fields[key] = value.trim();
    } else if (key === "startsAt") {
      if (typeof value !== "string" && !(value instanceof Date)) {
        throw new EventServiceError("A valid event start date is required", 400);
      }
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        throw new EventServiceError("A valid event start date is required", 400);
      }
      fields.startsAt = date;
    } else if (key === "ticketPrice") {
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        throw new EventServiceError("Ticket price must be a non-negative number", 400);
      }
      fields.ticketPrice = value;
    } else if (key === "availableSeats") {
      if (!Number.isSafeInteger(value) || value < 0) {
        throw new EventServiceError("Available seats must be a non-negative whole number", 400);
      }
      fields.availableSeats = value;
    }
  }

  if (Object.keys(fields).length === 0) {
    throw new EventServiceError("Event details are required", 400);
  }

  if (!partial) {
    for (const key of EVENT_FIELDS) {
      if (!Object.hasOwn(fields, key)) {
        throw new EventServiceError(`Valid ${key} is required`, 400);
      }
    }
  }

  return fields;
};

const parsePrice = (value) => {
  if (value === undefined) {
    return undefined;
  }
  if ((typeof value !== "string" && typeof value !== "number") ||
      (typeof value === "string" && !value.trim())) {
    throw new EventServiceError("Price filters must be non-negative numbers", 400);
  }
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) {
    throw new EventServiceError("Price filters must be non-negative numbers", 400);
  }
  return price;
};

const parseDate = (value, endOfDay = false) => {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string" || !value.trim()) {
    throw new EventServiceError("Date filters must be valid dates", 400);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new EventServiceError("Date filters must be valid dates", 400);
  }
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
};

export const createEvent = async (event, eventRepository) => {
  if (await eventRepository.existsByEventCode(event.eventCode)) {
    throw new EventCodeConflictError(event.eventCode);
  }

  return eventRepository.create(event);
};

export const createEventService = (eventRepository) => ({
  create: async (input) => {
    const fields = normalizeEventFields(input);
    try {
      return await createEvent(fields, eventRepository);
    } catch (error) {
      if (error instanceof EventCodeConflictError || isDuplicateCodeError(error)) {
        throw new EventCodeConflictError(fields.eventCode);
      }
      throw error;
    }
  },

  listUpcoming: async () => eventRepository.findUpcoming(new Date()),

  search: async (query = {}) => {
    if (!query || typeof query !== "object" || Array.isArray(query)) {
      throw new EventServiceError("Search filters must be valid", 400);
    }
    const parseText = (value) => {
      if (value === undefined) {
        return undefined;
      }
      if (typeof value !== "string" || value.length > 200) {
        throw new EventServiceError("Text filters must be valid", 400);
      }
      return value.trim();
    };
    const filters = {
      query: parseText(query.query),
      name: parseText(query.name),
      venue: parseText(query.venue),
      category: parseText(query.category),
      startDate: parseDate(query.startDate),
      endDate: parseDate(query.endDate, true),
      minPrice: parsePrice(query.minPrice),
      maxPrice: parsePrice(query.maxPrice),
    };

    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      throw new EventServiceError("The start date must not be after the end date", 400);
    }
    if (filters.minPrice !== undefined && filters.maxPrice !== undefined &&
        filters.minPrice > filters.maxPrice) {
      throw new EventServiceError("The minimum price must not exceed the maximum price", 400);
    }

    return eventRepository.search(filters, new Date());
  },

  update: async (id, input) => {
    const fields = normalizeEventFields(input, true);
    const existing = await eventRepository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new EventServiceError("Event not found", 404);
    }
    if (fields.eventCode && fields.eventCode !== existing.eventCode &&
        await eventRepository.existsByEventCode(fields.eventCode, id)) {
      throw new EventCodeConflictError(fields.eventCode);
    }

    try {
      const updated = await eventRepository.updateById(id, fields);
      if (!updated) {
        throw new EventServiceError("Event not found", 404);
      }
      return updated;
    } catch (error) {
      if (isDuplicateCodeError(error)) {
        throw new EventCodeConflictError(fields.eventCode);
      }
      throw error;
    }
  },

  delete: async (id) => {
    const deleted = await eventRepository.softDeleteById(id, new Date());
    if (!deleted) {
      throw new EventServiceError("Event not found", 404);
    }
    return deleted;
  },

  addSeats: async (id, seats) => {
    if (!Number.isSafeInteger(seats) || seats < 1) {
      throw new EventServiceError("Seats must be a positive whole number", 400);
    }
    const updated = await eventRepository.addSeats(id, seats);
    if (!updated) {
      throw new EventServiceError("Event not found", 404);
    }
    return updated;
  },
});
