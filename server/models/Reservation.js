// models/Reservation.js: a table booking.
// Dates are stored as "YYYY-MM-DD" text and times as "HH:MM" (easy to compare).
import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: [true, 'Date is required'], match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'] },
    time: { type: String, required: [true, 'Time is required'], match: [/^\d{2}:\d{2}$/, 'Time must be HH:MM'] },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'At least 1 guest'],
      max: [10, 'Tables are for at most 10 guests'],
    },
    reservationType: {
      type: String,
      enum: { values: ['Standard', 'Birthday', 'Anniversary', 'Business'], message: '{VALUE} is not a valid reservation type' },
      default: 'Standard',
    },
    tableNumber: { type: Number, required: true }, // given automatically
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
  },
  { timestamps: true }
);

export default mongoose.model('Reservation', reservationSchema);