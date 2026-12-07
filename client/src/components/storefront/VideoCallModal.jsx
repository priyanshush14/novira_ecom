import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Video, X } from 'lucide-react';
import api from '../../api/client.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { getSessionId } from '../../utils/analytics.js';
import { buildVideoCallWhatsAppMessage, buildWhatsAppUrl } from '../../utils/whatsapp.js';

const getDateString = (offsetDays = 0) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  return dt.toISOString().slice(0, 10);
};

export default function VideoCallModal({ isOpen, onClose, product = null, colorSelected = '' }) {
  const { pickText, t } = useLanguage();
  const { settings } = useStore();

  const today = getDateString(0);
  const tomorrow = getDateString(1);

  const [selectedDate, setSelectedDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setBookedInfo(null);
    setError('');
    setLoadingSlots(true);
    api
      .get(`/video-calls/available?date=${selectedDate}`)
      .then((res) => {
        const availableList = res.data.slots || [];
        setSlots(availableList);
        const firstOpen = availableList.find((s) => s.available);
        setSelectedTime(firstOpen ? firstOpen.timeSlot : '');
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [isOpen, selectedDate]);

  if (!isOpen) return null;

  const productTitle = product ? pickText(product.title) : 'Novira Signature Bag Collection';

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      setError('Please select an available time slot.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await api.post('/video-calls/book', {
        date: selectedDate,
        timeSlot: selectedTime,
        productId: product?._id || null,
        productTitle,
        colorSelected,
        customerName,
        customerPhone,
        sessionId: getSessionId(),
      });

      const waHref = buildWhatsAppUrl(
        settings?.whatsappBusinessNumber,
        buildVideoCallWhatsAppMessage({
          productTitle,
          date: selectedDate,
          timeSlot: selectedTime,
          customerName,
        })
      );

      setBookedInfo({ date: selectedDate, timeSlot: selectedTime, waHref });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reserve that slot. Please choose another.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 novira-modal-backdrop flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-ivory border border-sand rounded-card max-w-lg w-full p-6 shadow-studio space-y-5 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-linen text-stone"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1 pr-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-espresso">
            <Video className="w-4 h-4" /> 1-on-1 Live Look
          </div>
          <h3 className="font-display text-xl font-semibold text-charcoal">{t.videoCall.title}</h3>
          <p className="text-sm text-stone">
            {t.videoCall.subtitlePrefix}{' '}
            <strong className="text-charcoal">{productTitle}</strong> {t.videoCall.subtitleSuffix}
          </p>
        </div>

        {bookedInfo ? (
          <div className="p-5 rounded-card bg-alabaster border border-sand text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-sage-emerald mx-auto" />
            <div>
              <h4 className="font-display text-lg font-semibold text-charcoal">
                Slot Reserved: {bookedInfo.date} at {bookedInfo.timeSlot}
              </h4>
              <p className="text-xs text-stone mt-1">{t.videoCall.reassurance}</p>
            </div>
            <a
              href={bookedInfo.waHref}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-btn bg-sage-emerald text-ivory text-sm font-medium"
            >
              Send Confirmation on WhatsApp →
            </a>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4">
            {error && <p className="p-2.5 rounded-btn bg-red-50 text-red-700 text-xs">{error}</p>}

            {/* Step 1: Date */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone">
                {t.videoCall.step1}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDate(today)}
                  className={`py-2.5 px-3 rounded-btn border text-xs font-medium ${
                    selectedDate === today
                      ? 'bg-espresso text-ivory border-espresso'
                      : 'bg-linen text-charcoal border-sand'
                  }`}
                >
                  {t.videoCall.today}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(tomorrow)}
                  className={`py-2.5 px-3 rounded-btn border text-xs font-medium ${
                    selectedDate === tomorrow
                      ? 'bg-espresso text-ivory border-espresso'
                      : 'bg-linen text-charcoal border-sand'
                  }`}
                >
                  {t.videoCall.tomorrow}
                </button>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-stone absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={today}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full h-full pl-8 pr-2 py-2 rounded-btn border border-sand bg-linen text-xs text-charcoal"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Time Slots */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone">
                {t.videoCall.step2}
              </label>
              {loadingSlots ? (
                <p className="text-xs text-stone">Checking founder availability...</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.timeSlot)}
                      className={`py-2.5 px-2 rounded-btn border text-xs font-medium inline-flex items-center justify-center gap-1 ${
                        !slot.available
                          ? 'bg-alabaster text-stone/50 border-sand line-through cursor-not-allowed'
                          : selectedTime === slot.timeSlot
                            ? 'bg-espresso text-ivory border-espresso'
                            : 'bg-ivory text-charcoal border-sand hover:bg-linen'
                      }`}
                    >
                      <Clock className="w-3 h-3" /> {slot.timeSlot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Step 3: Details */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone">
                {t.videoCall.step3}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder={t.videoCall.namePlaceholder}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-btn bg-linen border border-sand text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder={t.videoCall.phonePlaceholder}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-btn bg-linen border border-sand text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedTime}
              className="w-full min-h-[48px] rounded-btn bg-sage-emerald text-ivory text-sm font-medium hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? 'Reserving Slot...' : t.videoCall.cta}
            </button>

            <p className="text-[11px] text-center text-stone">{t.videoCall.reassurance}</p>
          </form>
        )}
      </div>
    </div>
  );
}
