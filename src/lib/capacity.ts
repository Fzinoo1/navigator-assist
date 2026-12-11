// Invented figures for today, as running totals at the end of each hour.
// The last filled hour is "now" and includes the 15 requests in the queue.
export const SAFE_LIMIT = 120;
export const NOW_LABEL = "15:45";

export const HOURS = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];
export const RECEIVED_SO_FAR = [14, 33, 49, 61, 70, 81, 89, 96];
export const SORTED_SO_FAR = [9, 26, 41, 54, 63, 72, 78, 81];

/** Decisions made earlier today, before the requests now in the queue. */
export const EARLIER = { confirmed: 70, overridden: 11, redFlags: 4 };
