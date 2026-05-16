const { now, parseISO, formatDateDash } = require('../utils/formatTime');

function getWeekRange(dateTime = now()) {
  const dt = dateTime.setZone(dateTime.zoneName).startOf('day');
  const start = dt.minus({ days: dt.weekday - 1 }).startOf('day');
  const end = start.plus({ days: 6 }).endOf('day');

  return {
    start,
    end,
    startISO: start.toISO(),
    endISO: end.toISO(),
    title: `Duty ${formatDateDash(start)} s/d ${formatDateDash(end)}`,
    label: `${start.toFormat('dd/MM/yyyy')} - ${end.toFormat('dd/MM/yyyy')}`,
  };
}

function getWeekRangeFromISO(iso) {
  return getWeekRange(parseISO(iso));
}

module.exports = { getWeekRange, getWeekRangeFromISO };
