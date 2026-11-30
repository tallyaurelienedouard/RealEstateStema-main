// Checks of the dates typed by the buyer ("YYYY-MM-DD" and "HH:MM").

export function todayText() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

export function isValidDate(text) {
  const parts = text.split('-');
  if (parts.length !== 3 || parts[0].length !== 4 || parts[1].length !== 2 || parts[2].length !== 2) {
    return false;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  // new Date() changes 30/02 into 02/03: if the numbers changed, the date does not exist
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function isValidTime(text) {
  const parts = text.split(':');
  if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) {
    return false;
  }
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function toDate(dateText, timeText) {
  const d = dateText.split('-');
  const t = timeText.split(':');
  return new Date(Number(d[0]), Number(d[1]) - 1, Number(d[2]), Number(t[0]), Number(t[1]));
}
