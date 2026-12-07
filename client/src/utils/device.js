/**
 * Detects low-memory devices or slow mobile connections (3G/2G/Save-Data)
 * so the split-screen modal can default to the lightweight 4-photo carousel
 * with an optional "Load 3D View" toggle.
 */
export const shouldDefaultToPhotoFallback = () => {
  if (typeof navigator === 'undefined') return false;

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn) {
    if (conn.saveData) return true;
    if (['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return true;
  }

  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
    return true;
  }

  return false;
};

export const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
};
