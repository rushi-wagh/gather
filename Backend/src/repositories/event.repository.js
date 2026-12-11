const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createEventRepository = (Event) => ({
  existsByEventCode: async (eventCode, exceptId) => {
    const filter = { eventCode };
    if (exceptId) {
      filter._id = { $ne: exceptId };
    }
    return Boolean(await Event.exists(filter));
  },

  create: async (event) => Event.create(event),

  findUpcoming: async (now) => Event.find({
    startsAt: { $gt: now },
    deletedAt: null,
  }).sort({ startsAt: 1 }),

  search: async (filters, now) => {
    const criteria = {
      startsAt: { $gt: now },
      deletedAt: null,
    };

    if (filters.query) {
      const keyword = new RegExp(escapeRegex(filters.query), "i");
      criteria.$or = ["name", "venue", "category"].map((field) => ({
        [field]: keyword,
      }));
    }

    for (const field of ["name", "venue", "category"]) {
      if (filters[field]) {
        criteria[field] = new RegExp(escapeRegex(filters[field]), "i");
      }
    }
    if (filters.startDate || filters.endDate) {
      if (filters.startDate) {
        criteria.startsAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        criteria.startsAt.$lte = filters.endDate;
      }
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      criteria.ticketPrice = {};
      if (filters.minPrice !== undefined) {
        criteria.ticketPrice.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        criteria.ticketPrice.$lte = filters.maxPrice;
      }
    }

    return Event.find(criteria).sort({ startsAt: 1 });
  },

  findById: async (id) => Event.findById(id),

  updateById: async (id, fields) => Event.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: fields },
    { new: true, runValidators: true },
  ),

  softDeleteById: async (id, deletedAt) => Event.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt } },
    { new: true },
  ),

  addSeats: async (id, seats) => Event.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $inc: { availableSeats: seats } },
    { new: true, runValidators: true },
  ),

  reserveSeats: async (id, tickets, now) => Event.findOneAndUpdate(
    {
      _id: id,
      deletedAt: null,
      startsAt: { $gt: now },
      availableSeats: { $gte: tickets },
    },
    { $inc: { availableSeats: -tickets } },
    { new: true },
  ),

  restoreSeats: async (id, tickets) => Event.findByIdAndUpdate(
    id,
    { $inc: { availableSeats: tickets } },
    { new: true },
  ),
});
