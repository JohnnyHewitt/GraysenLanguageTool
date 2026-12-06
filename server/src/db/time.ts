/** Formats a Date the way SQLite's datetime('now') does (UTC, 'YYYY-MM-DD HH:MM:SS'), so strings compare correctly. */
export function toSqlDate(date: Date): string {
  return date.toISOString().replace('T', ' ').slice(0, 19);
}

/** Start of the UTC day containing `date`, in SQLite format. */
export function startOfDaySql(date: Date): string {
  return `${date.toISOString().slice(0, 10)} 00:00:00`;
}
