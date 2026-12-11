import mongoose from "mongoose";

export const eventSchema = new mongoose.Schema({
  eventCode: {
    type: String,
    required: true,
    trim: true,
  },
}, {
  timestamps: true,
});

eventSchema.index({ eventCode: 1 }, { unique: true });

export const Event = mongoose.model("Event", eventSchema);
