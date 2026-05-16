const { stopDutyForUser } = require('../services/dutyService');
const { canUseMember } = require('../services/permissionService');
const { getGuildConfig } = require('../database/settings');
const { successEmbed, errorEmbed, warningEmbed } = require('../utils/embeds');
const { formatTime, parseISO } = require('../utils/formatTime');

module.exports = {
  customId: 'duty:stop',
  async execute(interaction) {
    if (!canUseMember(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Kamu tidak punya role untuk memakai tombol duty.')], ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const result = await stopDutyForUser(interaction.user);
    if (!result.ok) {
      return interaction.editReply({ embeds: [errorEmbed('Off Duty gagal', result.reason)] });
    }

    const start = parseISO(result.log.start_time);
    const end = parseISO(result.log.end_time);
    const sheetStatus = result.sheetsEnabled ? 'Data berhasil masuk ke Google Spreadsheet.' : 'Google Sheets belum aktif, data hanya tersimpan di SQLite.';

    const description = [
      `Nama Discord: **${result.member.discord_username}**`,
      `Nama IC: **${result.member.ic_name}**`,
      `Mulai: **${formatTime(start)}**`,
      `Selesai: **${formatTime(end)}**`,
      `Durasi: **${result.durationText}**`,
      '',
      sheetStatus,
    ].join('\n');

    const embed = result.overMaxDuration
      ? warningEmbed('🔴 Duty selesai dengan warning', `${description}\n\n⚠️ Durasi melebihi batas normal.`)
      : successEmbed('🔴 Duty selesai', description);

    await interaction.editReply({ embeds: [embed] });

    const guildConfig = getGuildConfig(interaction.guildId);
    const logChannelId = guildConfig.dutyLogChannelId;
    if (logChannelId) {
      const channel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
      if (channel) {
        await channel.send({ embeds: [embed] });
      }
    }
  },
};
