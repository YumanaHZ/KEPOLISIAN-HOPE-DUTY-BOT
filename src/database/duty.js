const { db } = require('./db');
const { now } = require('../utils/formatTime');

function startDuty({ discordId, startTime, weekStart, weekEnd }) {
  const timestamp = now().toISO();
  db.prepare(`
    INSERT INTO active_duties (discord_id, start_time, week_start, week_end, status, created_at)
    VALUES (?, ?, ?, ?, 'active', ?)
  `).run(discordId, startTime, weekStart, weekEnd, timestamp);

  return getActiveDuty(discordId);
}

function getActiveDuty(discordId) {
  return db.prepare("SELECT * FROM active_duties WHERE discord_id = ? AND status = 'active'").get(discordId);
}

function listActiveDuties() {
  return db.prepare(`
    SELECT a.*, m.discord_username, m.ic_name, m.rank, m.division
    FROM active_duties a
    JOIN members m ON m.discord_id = a.discord_id
    WHERE a.status = 'active'
    ORDER BY a.start_time ASC
  `).all();
}

function stopDuty(discordId) {
  db.prepare('DELETE FROM active_duties WHERE discord_id = ?').run(discordId);
}

function insertDutyLog(log) {
  const result = db.prepare(`
    INSERT INTO duty_logs (
      discord_id, discord_username, ic_name, rank, division,
      start_time, end_time, duration_minutes, duration_text,
      week_start, week_end, sheet_name, stopped_by, stop_reason, created_at
    ) VALUES (
      @discordId, @discordUsername, @icName, @rank, @division,
      @startTime, @endTime, @durationMinutes, @durationText,
      @weekStart, @weekEnd, @sheetName, @stoppedBy, @stopReason, @createdAt
    )
  `).run(log);

  return getDutyLogById(result.lastInsertRowid);
}

function getDutyLogById(id) {
  return db.prepare('SELECT * FROM duty_logs WHERE id = ?').get(id);
}

function countDutyLogsByWeek(weekStart, weekEnd) {
  return db.prepare('SELECT COUNT(*) AS total FROM duty_logs WHERE week_start = ? AND week_end = ?').get(weekStart, weekEnd).total;
}

function getWeeklySummary(weekStart, weekEnd, limit = 500) {
  return db.prepare(`
    SELECT
      discord_id,
      discord_username,
      ic_name,
      rank,
      division,
      SUM(duration_minutes) AS total_minutes,
      COUNT(*) AS sessions
    FROM duty_logs
    WHERE week_start = ? AND week_end = ?
    GROUP BY discord_id
    ORDER BY total_minutes DESC, discord_username ASC
    LIMIT ?
  `).all(weekStart, weekEnd, limit);
}

function getMemberWeeklyTotal(discordId, weekStart, weekEnd) {
  const row = db.prepare(`
    SELECT COALESCE(SUM(duration_minutes), 0) AS total_minutes, COUNT(*) AS sessions
    FROM duty_logs
    WHERE discord_id = ? AND week_start = ? AND week_end = ?
  `).get(discordId, weekStart, weekEnd);

  return row;
}

module.exports = {
  startDuty,
  getActiveDuty,
  listActiveDuties,
  stopDuty,
  insertDutyLog,
  getDutyLogById,
  countDutyLogsByWeek,
  getWeeklySummary,
  getMemberWeeklyTotal,
};
