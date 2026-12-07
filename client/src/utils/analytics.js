import api from '../api/client.js';

const getStorageId = (storage, key, prefix) => {
  let val = storage.getItem(key);
  if (!val) {
    val = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    storage.setItem(key, val);
  }
  return val;
};

export const getSessionId = () => getStorageId(sessionStorage, 'novira_session_id', 'sess');
export const getVisitorId = () => getStorageId(localStorage, 'novira_visitor_id', 'vis');

export const detectTrafficAttribution = () => {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source') || '';
  const utmMedium = params.get('utm_medium') || '';
  const utmCampaign = params.get('utm_campaign') || '';

  const ref = (document.referrer || '').toLowerCase();
  let trafficSource = 'Direct';

  if (utmSource) {
    const low = utmSource.toLowerCase();
    if (low.includes('insta')) trafficSource = 'Instagram';
    else if (low.includes('whatsapp') || low === 'wa') trafficSource = 'WhatsApp';
    else if (low.includes('google')) trafficSource = 'Google';
    else trafficSource = 'UTM';
  } else if (ref.includes('instagram')) {
    trafficSource = 'Instagram';
  } else if (ref.includes('whatsapp') || ref.includes('wa.me')) {
    trafficSource = 'WhatsApp';
  } else if (ref.includes('google')) {
    trafficSource = 'Google';
  } else if (ref) {
    trafficSource = 'Other';
  }

  return {
    trafficSource,
    utm: { source: utmSource, medium: utmMedium, campaign: utmCampaign },
  };
};

export const trackEvent = async (payload) => {
  try {
    const attribution = detectTrafficAttribution();
    await api.post('/analytics/event', {
      sessionId: getSessionId(),
      visitorId: getVisitorId(),
      trafficSource: attribution.trafficSource,
      utm: attribution.utm,
      ...payload,
    });
  } catch {
    // Non-blocking analytics failure should never disrupt shopping flow
  }
};
