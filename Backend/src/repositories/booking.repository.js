export const createBookingRepository = (BookingModel) => ({
  create: async (booking) => BookingModel.create(booking),

  findById: async (id) => BookingModel.findById(id),

  findByUserId: async (userId) => BookingModel.find({ userId })
    .sort({ bookedAt: -1 })
    .populate("eventId", "name venue category startsAt ticketPrice"),

  cancelIfConfirmed: async (id, userId) => BookingModel.findOneAndUpdate(
    { _id: id, userId, status: "confirmed" },
    { $set: { status: "cancelled" } },
    { new: true },
  ),

  restoreConfirmedStatus: async (id) => BookingModel.updateOne(
    { _id: id, status: "cancelled" },
    { $set: { status: "confirmed" } },
  ),
});
