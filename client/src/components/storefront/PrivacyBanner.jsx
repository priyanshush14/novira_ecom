import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';

export default function PrivacyBanner() {
  const { t } = useLanguage();
  const { settings } = useStore();
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('novira_privacy_ack') === 'true'
  );
  const [showMore, setShowMore] = useState(false);

  if (dismissed || settings?.privacyNoticeEnabled === false) {
    return null;
  }

  const handleAck = () => {
    localStorage.setItem('novira_privacy_ack', 'true');
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 bg-ivory border border-sand rounded-card p-4 shadow-studio">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-espresso shrink-0 mt-0.5" />
        <div className="space-y-2.5">
          <p className="text-xs text-stone leading-relaxed">{t.privacy.text}</p>
          {showMore && (
            <p className="text-[11px] text-stone bg-linen p-2 rounded-btn">
              We record anonymous session views, search terms, and cart events to improve bag sizing, stock availability, and video-call scheduling. No third-party ad trackers.
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAck}
              className="px-3.5 py-1.5 rounded-btn bg-espresso text-ivory text-xs font-medium"
            >
              {t.privacy.gotIt}
            </button>
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="px-3 py-1.5 rounded-btn border border-sand text-xs text-stone hover:text-charcoal"
            >
              {t.privacy.learnMore}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
