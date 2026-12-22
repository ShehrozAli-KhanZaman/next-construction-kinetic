// Display switches for the public RealtorMFI house pages. Used by both the browser code and the
// /api/realtormfi route handlers, so one change here covers cards, details page and API data.

// House numbers are hidden from the public for now: visitors contact the agent for the exact
// house. Set to true to show them again (cards, details page, WhatsApp text and API data).
// The realtor's admin pages always show the number.
export const SHOW_HOUSE_NUMBER = false
