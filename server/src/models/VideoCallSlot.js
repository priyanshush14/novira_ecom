import mongoose from 'mongoose';

const videoCallSlotSchema = new mongoose.Schema(
  {
    date: {
      type: String, // ISO date string YYYY-MM-DD
      required: [true, 'Slot date is required'],
      trim: true,
    },
    timeSlot: {
      type: String, // e.g., "11:00 AM", "2:30 PM"
      required: [true, 'Time slot is required'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      default: 10,
    },
    status: {
      type: String,
      enum: ['available', 'booked', 'completed', 'cancelled', 'blocked'],
      default: 'available',
    },
    booking: {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        default: null,
      },
      productTitle: { type: String, trim: true, default: '' },
      colorSelected: { type: String, trim: true, default: '' },
      customerName: { type: String, trim: true, default: '' },
      customerPhone: { type: String, trim: true, default: '' },
      notes: { type: String, trim: true, default: '' },
      meetingLink: { type: String, trim: true, default: '' },
      bookedAt: { type: Date, default: null },
      convertedToOrder: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

videoCallSlotSchema.index({ date: 1, timeSlot: 1 }, { unique: true });
videoCallSlotSchema.index({ status: 1, date: 1 });

const VideoCallSlot = mongoose.model('VideoCallSlot', videoCallSlotSchema);
export default VideoCallSlot;
