const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] trackingId=${trackingId} destination=${destinationCity} email=${customerEmail || 'unknown'}`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done [${new Date().toISOString()}] SMS notification sent for trackingId=${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error [${new Date().toISOString()}]:`, err.message);
  }
});
