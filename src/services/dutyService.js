const { getActiveMember } = require('../database/members');
const dutyRepo = require('../database/duty');
const { getWeekRange, getWeekRangeFromISO } = require('./weekService');
const { minutesToText, isOverMaxDuration } = require('./durationService');
const { now, minutesBetween } = require('../utils/formatTime');
const { config } = require('../config');
const sheetsService = require('./googleSheets');

async function startDutyForUser(user) {
  const member = getActiveMember(user.id);
  if (!member) {
    return { ok: false, reason: 'Kamu belum terdaftar sebagai anggota aktif.' };
  }

  const active = dutyRepo.getActiveDuty(user.id);
  if (active) {
    return { ok: false, reason: 'Kamu sudah sedang duty. Gunakan tombol Off Duty untuk menyelesaikan duty.' };
  }

  const start = now();
  const week = getWeekRange(start);
  const activeDuty = dutyRepo.startDuty({
    discordId: user.id,
    startTime: start.toISO(),
    weekStart: week.startISO,
    weekEnd: week.endISO,
  });

  return { ok: true, member, activeDuty, week, start };
}

async function stopDutyForUser(user, options = {}) {
  const member = getActiveMember(user.id);
  if (!member) {
    return { ok: false, reason: 'Kamu belum terdaftar sebagai anggota aktif.' };
  }

  const active = dutyRepo.getActiveDuty(user.id);
  if (!active) {
    return { ok: false, reason: 'Kamu belum sedang duty.' };
  }

  return finishDutySession({
    discordId: user.id,
    stoppedBy: options.stoppedBy || 'member',
    stopReason: options.stopReason || null,
  });
}

async function forceStopDuty(discordId, reason = null) {
  const active = dutyRepo.getActiveDuty(discordId);
  if (!active) {
    return { ok: false, reason: 'Anggota ini tidak sedang duty.' };
  }

  return finishDutySession({
    discordId,
    stoppedBy: 'admin',
    stopReason: reason || 'Force stop oleh admin',
  });
}

async function finishDutySession({ discordId, stoppedBy, stopReason }) {
  const member = getActiveMember(discordId);
  const active = dutyRepo.getActiveDuty(discordId);

  if (!member) return { ok: false, reason: 'Anggota tidak ditemukan atau tidak aktif.' };
  if (!active) return { ok: false, reason: 'Session duty aktif tidak ditemukan.' };

  const end = now();
  const durationMinutes = minutesBetween(active.start_time, end.toISO());
  const durationText = minutesToText(durationMinutes);
  const week = getWeekRangeFromISO(active.start_time);
  const no = dutyRepo.countDutyLogsByWeek(week.startISO, week.endISO) + 1;

  const logPayload = {
    discordId: member.discord_id,
    discordUsername: member.discord_username,
    icName: member.ic_name,
    rank: member.rank,
    division: member.division,
    startTime: active.start_time,
    endTime: end.toISO(),
    durationMinutes,
    durationText,
    weekStart: week.startISO,
    weekEnd: week.endISO,
    sheetName: week.title,
    stoppedBy,
    stopReason,
    createdAt: end.toISO(),
  };

  const inserted = dutyRepo.insertDutyLog(logPayload);
  dutyRepo.stopDuty(discordId);

  const summaryRows = dutyRepo.getWeeklySummary(week.startISO, week.endISO);
  const sheetsResult = await sheetsService.appendLogAndSummary({ log: inserted, no, summaryRows });

  return {
    ok: true,
    member,
    active,
    log: inserted,
    week,
    end,
    durationMinutes,
    durationText,
    overMaxDuration: isOverMaxDuration(durationMinutes, config.system.maxDutyHours),
    sheetsEnabled: sheetsResult.enabled,
    no,
    summaryRows,
  };
}

function getUserStatus(discordId) {
  const member = getActiveMember(discordId);
  const active = dutyRepo.getActiveDuty(discordId);
  const week = getWeekRange(now());
  const weeklyTotal = dutyRepo.getMemberWeeklyTotal(discordId, week.startISO, week.endISO);

  return { member, active, week, weeklyTotal };
}

function getWeeklySummaryNow(limit = 20) {
  const week = getWeekRange(now());
  const rows = dutyRepo.getWeeklySummary(week.startISO, week.endISO, limit);
  return { week, rows };
}

module.exports = {
  startDutyForUser,
  stopDutyForUser,
  forceStopDuty,
  getUserStatus,
  getWeeklySummaryNow,
};
