// models/Event.js: special events (birthday parties, corporate gatherings) in our event room.
import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: { values: ['Birthday party', 'Corporate event', 'Other'], message: '{VALUE} is not a valid event type' },
    },
    date: { type: String, required: [true, 'Date is required'], match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'] },
    time: { type: String, required: [true, 'Time is required'], match: [/^\d{2}:\d{2}$/, 'Time must be HH:MM'] },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [10, 'Events need at least 10 guests'],
      max: [50, 'Our event room holds at most 50 guests'],
    },
    requirements: { type: String, default: '' }, // decorations, projector, cake...
    menuSelection: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }],
    status: { type: String, enum: ['Pending', 'Approved', 'Cancelled'], default: 'Pending' },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);