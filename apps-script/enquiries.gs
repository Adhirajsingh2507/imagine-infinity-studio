// In the enquiries Sheet: Extensions → Apps Script, paste this, then
// Deploy → New deployment → Web app, execute as "Me", access "Anyone".
function doPost(e) {
  // Cap length, and keep visitor text from being run as a formula.
  const clean = (v) => String(v || "").slice(0, 5000).replace(/^[=+\-@]/, "'$&");
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (sheet.getLastRow() === 0) sheet.appendRow(["Received", "Form", "Enquiry"]);
    sheet.appendRow([new Date(), clean(e.parameter.source), clean(e.parameter.details)]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}
