function localDateString(offsetMinutes) {
  const now = new Date(Date.now() + offsetMinutes * 60000);
  return now.toISOString().slice(0, 10); // YYYY-MM-DD in local-shifted time
}

module.exports = { localDateString };
