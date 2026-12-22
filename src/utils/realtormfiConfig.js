// Display switches for the public RealtorMFI house pages. Used by both the browser code and the
// /api/realtormfi route handlers, so one change here covers cards, details page and API data.

// House numbers are hidden from the public for now: visitors contact the agent for the exact
// house. Set to true to show them again (cards, details page, WhatsApp text and API data).
// The realtor's admin pages always show the number.
export const SHOW_HOUSE_NUMBER = false

// Location map on the house details page (block-level circle, never the exact house).
// Off for now: while false the Location section is not shown, Google Maps is not loaded and
// /api/realtormfi/location answers 404. Set to true once the backend with /realtormfi/location
// is deployed.
export const SHOW_LOCATION_MAP = false
