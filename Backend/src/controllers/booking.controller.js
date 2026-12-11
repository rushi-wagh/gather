export const createBookingController = (bookingService) => ({
  listMine: async (req, res) => {
    const bookings = await bookingService.listForUser(req.auth.sub);
    res.status(200).json({ bookings });
  },

  cancel: async (req, res) => {
    const booking = await bookingService.cancel({
      bookingId: req.params.id,
      userId: req.auth.sub,
    });
    res.status(200).json({ booking });
  },
});
