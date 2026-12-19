// Copies each enquiry into the studio's Google Sheet (apps-script/enquiries.gs).
// Fire-and-forget: the WhatsApp / email hand-off never waits for it or fails with it.
// Paste the web app's /exec URL here; while empty, nothing is sent.
export const SHEET_URL = "https://script.google.com/macros/s/AKfycbzP9BaMWL-ie1Z_Dn-g4RKmSAKxvfx7SqnOnl5bBMF_QDbn2Rr15JYnnzua47OVsNwh/exec";

export function logEnquiry(source, details, url = SHEET_URL) {
  if (!url) return;
  // A form-encoded body is a "simple request": Apps Script answers no CORS preflight.
  fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams({ source, details }) }).catch(() => {});
}
