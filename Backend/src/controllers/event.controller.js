export const createEventController = ({ eventService, bookingService }) => ({
  list: async (_req, res) => {
    const events = await eventService.listUpcoming();
    res.status(200).json({ events });
  },

  search: async (req, res) => {
    const events = await eventService.search(req.query);
    res.status(200).json({ events });
  },

  create: async (req, res) => {
    const event = await eventService.create(req.body);
    res.status(201).json({ event });
  },

  update: async (req, res) => {
    const event = await eventService.update(req.params.id, req.body);
    res.status(200).json({ event });
  },

  delete: async (req, res) => {
    await eventService.delete(req.params.id);
    res.status(200).json({ message: "Event deleted" });
  },

  addSeats: async (req, res) => {
    const event = await eventService.addSeats(req.params.id, req.body?.seats);
    res.status(200).json({ event });
  },

  book: async (req, res) => {
    const booking = await bookingService.create({
      eventId: req.params.id,
      userId: req.auth.sub,
      tickets: req.body?.tickets,
    });
    res.status(201).json({ booking });
  },
});
