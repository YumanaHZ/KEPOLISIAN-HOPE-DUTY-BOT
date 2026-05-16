const { PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../database/settings');

function hasRole(member, roleId) {
  if (!roleId) return false;
  return member?.roles?.cache?.has(roleId) || false;
}

function isServerAdmin(member) {
  return member?.permissions?.has(PermissionFlagsBits.Administrator) || false;
}

function canUseAdmin(member, guildId) {
  const guildConfig = getGuildConfig(guildId);
  return isServerAdmin(member) || hasRole(member, guildConfig.adminRoleId);
}

function canUseMember(member, guildId) {
  const guildConfig = getGuildConfig(guildId);
  if (!guildConfig.memberRoleId) return true;
  return hasRole(member, guildConfig.memberRoleId) || canUseAdmin(member, guildId);
}

module.exports = { canUseAdmin, canUseMember, hasRole };
