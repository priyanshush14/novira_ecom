import { useState } from 'react';
import { CalendarPlus, CheckCircle2, MessageCircle, Video, XCircle } from 'lucide-react';
import api from '../../api/client.js';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';

export default function AdminVideoCallsTab({ slots, onRefresh }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('4:00 PM');
  const [status, setStatus] = useState('available');
  const [saving, setSaving] = useState(false);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/video-calls/slots', { date, timeSlot, status });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const updateSlot = async (id, payload) => {
    await api.put(`/video-calls/${id}`, payload);
    await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-ivory border border-sand rounded-card p-5 shadow-card h-fit">
        <h3 className="font-display text-lg font-semibold text-charcoal mb-2">
          Configure Date Slot
        </h3>
        <p className="text-xs text-stone mb-4">
          Add an extra slot or block a specific time on a date to override default daily availability.
        </p>
        <form onSubmit={handleAddSlot} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Time Slot</label>
            <input
              type="text"
              required
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              placeholder="e.g., 4:00 PM"
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Initial State</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            >
              <option value="available">Available (Open for Booking)</option>
              <option value="blocked">Blocked (Unavailable)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium"
          >
            <CalendarPlus className="w-4 h-4" /> Save Slot Rule
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 bg-ivory border border-sand rounded-card p-5 shadow-card">
        <h3 className="font-display text-lg font-semibold text-charcoal mb-4">
          Booked &amp; Configured Video Call Slots ({slots.length})
        </h3>
        {slots.length === 0 ? (
          <p className="text-sm text-stone">
            No custom or booked slots yet. Customers automatically see your default daily slots from Storefront Settings.
          </p>
        ) : (
          <div className="space-y-3">
            {slots.map((slot) => {
              const b = slot.booking || {};
              const waMsg = `Hi ${b.customerName || ''}! Here is your Novira 1-on-1 Live Video Look link for ${b.productTitle || 'your bag'} (${slot.date} at ${slot.timeSlot}): ${b.meetingLink || '[Insert Google Meet / WhatsApp Video]'}`;

              return (
                <div
                  key={slot._id}
                  className="p-4 rounded-btn border border-sand bg-alabaster flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-espresso" />
                      <span className="font-medium text-charcoal">
                        {slot.date} • {slot.timeSlot}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase ${
                          slot.status === 'booked'
                            ? 'bg-emerald-50 text-sage-emerald'
                            : slot.status === 'completed'
                              ? 'bg-linen text-charcoal'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {slot.status}
                      </span>
                    </div>

                    {b.customerName ? (
                      <div className="text-sm text-charcoal">
                        <p>
                          <strong>{b.customerName}</strong> ({b.customerPhone}) —{' '}
                          <span className="text-stone">
                            {b.productTitle} {b.colorSelected ? `(${b.colorSelected})` : ''}
                          </span>
                        </p>
                        {b.notes && <p className="text-xs text-stone mt-0.5">Note: {b.notes}</p>}
                      </div>
                    ) : (
                      <p className="text-xs text-stone">No customer booking attached.</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {slot.status === 'booked' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateSlot(slot._id, { status: 'completed' })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-btn bg-espresso text-ivory text-xs font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSlot(slot._id, { convertedToOrder: !b.convertedToOrder })
                          }
                          className={`px-3 py-1.5 rounded-btn border text-xs font-medium ${
                            b.convertedToOrder
                              ? 'bg-emerald-50 border-sage-emerald text-sage-emerald'
                              : 'bg-ivory border-sand text-charcoal'
                          }`}
                        >
                          {b.convertedToOrder ? 'Converted ✓' : 'Mark Converted'}
                        </button>
                        {b.customerPhone && (
                          <a
                            href={buildWhatsAppUrl(b.customerPhone, waMsg)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-btn bg-sage-emerald text-ivory text-xs font-medium"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Send Link
                          </a>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        updateSlot(slot._id, {
                          status: slot.status === 'blocked' ? 'available' : 'blocked',
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-btn border border-sand bg-ivory text-xs text-stone"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {slot.status === 'blocked' ? 'Unblock' : 'Release / Block'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
