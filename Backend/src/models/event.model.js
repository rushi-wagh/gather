import mongoose from "mongoose";

export const eventSchema = new mongoose.Schema({
  eventCode: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  venue: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  startsAt: {
    type: Date,
    required: true,
  },
  ticketPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isSafeInteger,
      message: "Available seats must be a safe integer",
    },
  },
  deletedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

eventSchema.index({ eventCode: 1 }, { unique: true });

export const Event = mongoose.model("Event", eventSchema);
