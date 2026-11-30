// 📷 QR codes for pairing a local party: drawn on screen, and read with the camera (the phone's own reader where it
// has one, else jsQR, loaded only when it's needed).
import qrcode from './qrcode.mjs';

/** An SVG QR code of `text` (black on white, with the quiet border a reader needs). */
export function qrSvg(text) {
  const qr = qrcode(0, 'L');
  qr.addData(text, 'Byte');
  qr.make();
  const n = qr.getModuleCount(), m = 4, size = n + m * 2;
  let path = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="Pairing code">` +
    `<rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

/** The camera, reading QR codes into `found(text)` until stopped. Throws if there's no camera, or it isn't allowed. */
export async function startScanner(video, found) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('This phone’s browser can’t use the camera here.');
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
  video.srcObject = stream;
  video.setAttribute('playsinline', '');
  video.muted = true;
  await video.play().catch(() => {});
  let detector = null;
  try {
    if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] });
  } catch {
    detector = null;
  }
  const jsQR = detector ? null : (await import('./jsqr.mjs')).default;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let on = true;
  let last = '';
  const look = async () => {
    if (!on) return;
    try {
      if (video.readyState >= 2 && video.videoWidth) {
        let text = null;
        if (detector) text = (await detector.detect(video))[0]?.rawValue ?? null;
        else {
          const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          text = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
        }
        if (text && text !== last) {
          last = text;
          found(text);
        }
      }
    } catch {
      // (a frame it couldn't read: the next one)
    }
    if (on) setTimeout(look, 150);
  };
  look();
  return () => {
    on = false;
    for (const track of stream.getTracks()) track.stop();
    video.srcObject = null;
  };
}
