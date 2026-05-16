function minutesToText(totalMinutes) {
  const safeMinutes = Math.max(0, Number(totalMinutes || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${hours} jam ${minutes} menit`;
}

function isOverMaxDuration(totalMinutes, maxDutyHours) {
  return totalMinutes > maxDutyHours * 60;
}

module.exports = { minutesToText, isOverMaxDuration };
