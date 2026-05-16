const { db } = require('./db');
const { now } = require('../utils/formatTime');
const { config } = require('../config');

function setSetting(guildId, key, value) {
  db.prepare(`
    INSERT INTO settings (guild_id, key, value, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(guild_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(guildId, key, value, now().toISO());
}

function getSetting(guildId, key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE guild_id = ? AND key = ?').get(guildId, key);
  return row?.value ?? fallback;
}

function getGuildConfig(guildId) {
  return {
    adminRoleId: getSetting(guildId, 'admin_role_id', config.roles.adminRoleId),
    memberRoleId: getSetting(guildId, 'member_role_id', config.roles.memberRoleId),
    dutyLogChannelId: getSetting(guildId, 'duty_log_channel_id', config.channels.dutyLogChannelId),
    rekapChannelId: getSetting(guildId, 'rekap_channel_id', config.channels.rekapChannelId),
    dutyPanelChannelId: getSetting(guildId, 'duty_panel_channel_id', null),
  };
}

module.exports = { setSetting, getSetting, getGuildConfig };
