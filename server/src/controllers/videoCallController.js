import { AnalyticsEvent, Product, VideoCallSlot } from '../models/index.js';
import { getOrCreateSettings } from '../utils/settingsHelper.js';
import { normalizePhone } from '../utils/helpers.js';

const getTodayIso = () => new Date().toISOString().slice(0, 10);

export const getAvailableSlots = async (req, res, next) => {
  try {
    const date = (req.query.date || getTodayIso()).trim();
    const settings = await getOrCreateSettings();
    const defaultTimes = settings.defaultVideoCallSlots || ['11:00 AM', '2:30 PM', '5:00 PM', '7:30 PM'];

    const existingSlots = await VideoCallSlot.find({ date });
    const byTime = new Map(existingSlots.map((s) => [s.timeSlot, s]));

    // Combine default template slots + any custom slots created by admin for that date
    const allTimes = Array.from(new Set([...defaultTimes, ...existingSlots.map((s) => s.timeSlot)]));

    const slots = allTimes.map((timeSlot) => {
      const record = byTime.get(timeSlot);
      if (record) {
        return {
          _id: record._id,
          date,
          timeSlot,
          status: record.status,
          available: record.status === 'available',
        };
      }
      return {
        _id: null,
        date,
        timeSlot,
        status: 'available',
        available: true,
      };
    });

    return res.json({ date, slots });
  } catch (error) {
    return next(error);
  }
};

export const bookVideoCallSlot = async (req, res, next) => {
  try {
    const {
      date,
      timeSlot,
      productId,
      colorSelected,
      customerName,
      customerPhone,
      notes,
      sessionId,
    } = req.body;

    if (!date || !timeSlot || !customerName || !customerPhone) {
      return res.status(400).json({
        message: 'Date, time slot, customer name, and WhatsApp number are required',
      });
    }

    let product = null;
    if (productId) {
      product = await Product.findById(productId);
    }

    const bookingPayload = {
      product: product?._id || null,
      productTitle: product?.title?.en || req.body.productTitle || 'Novira Bag Collection',
      colorSelected: colorSelected || '',
      customerName: customerName.trim(),
      customerPhone: normalizePhone(customerPhone) || customerPhone.trim(),
      notes: (notes || '').trim(),
      meetingLink: '',
      bookedAt: new Date(),
      convertedToOrder: false,
    };

    // Atomic check-and-book to prevent double booking on the exact same date & timeSlot
    let slot = await VideoCallSlot.findOneAndUpdate(
      { date: date.trim(), timeSlot: timeSlot.trim(), status: 'available' },
      { $set: { status: 'booked', booking: bookingPayload } },
      { new: true }
    );

    if (!slot) {
      const existing = await VideoCallSlot.findOne({ date: date.trim(), timeSlot: timeSlot.trim() });
      if (existing) {
        return res.status(409).json({
          message: 'This video call slot was just booked or blocked. Please choose another time.',
        });
      }

      slot = await VideoCallSlot.create({
        date: date.trim(),
        timeSlot: timeSlot.trim(),
        status: 'booked',
        booking: bookingPayload,
      });
    }

    if (sessionId) {
      await AnalyticsEvent.create({
        sessionId,
        eventType: 'book_video_call',
        product: product?._id || null,
        metadata: {
          date: slot.date,
          timeSlot: slot.timeSlot,
          customerName: bookingPayload.customerName,
          customerPhone: bookingPayload.customerPhone,
        },
      });
    }

    return res.status(201).json({ slot });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This slot is no longer available. Please select another time.',
      });
    }
    return next(error);
  }
};

export const getAdminVideoCalls = async (req, res, next) => {
  try {
    const { status, date } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (date) filter.date = date;

    const slots = await VideoCallSlot.find(filter)
      .populate('booking.product')
      .sort({ date: 1, timeSlot: 1 });

    return res.json({ slots });
  } catch (error) {
    return next(error);
  }
};

export const upsertAdminSlot = async (req, res, next) => {
  try {
    const { date, timeSlot, status = 'available', durationMinutes = 10 } = req.body;
    if (!date || !timeSlot) {
      return res.status(400).json({ message: 'Date and timeSlot are required' });
    }

    const slot = await VideoCallSlot.findOneAndUpdate(
      { date: date.trim(), timeSlot: timeSlot.trim() },
      { $set: { status, durationMinutes } },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(201).json({ slot });
  } catch (error) {
    return next(error);
  }
};

export const updateAdminSlot = async (req, res, next) => {
  try {
    const { status, meetingLink, convertedToOrder, notes } = req.body;
    const slot = await VideoCallSlot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Video call slot not found' });
    }

    if (status) slot.status = status;
    if (status === 'available') {
      slot.booking = {
        product: null,
        productTitle: '',
        colorSelected: '',
        customerName: '',
        customerPhone: '',
        notes: '',
        meetingLink: '',
        bookedAt: null,
        convertedToOrder: false,
      };
    } else {
      if (meetingLink !== undefined) slot.booking.meetingLink = meetingLink;
      if (convertedToOrder !== undefined) slot.booking.convertedToOrder = Boolean(convertedToOrder);
      if (notes !== undefined) slot.booking.notes = notes;
    }

    await slot.save();
    return res.json({ slot });
  } catch (error) {
    return next(error);
  }
};
