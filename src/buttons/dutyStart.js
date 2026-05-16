const { startDutyForUser } = require('../services/dutyService');
const { canUseMember } = require('../services/permissionService');
const { getGuildConfig } = require('../database/settings');
const { successEmbed, errorEmbed } = require('../utils/embeds');
const { formatTime } = require('../utils/formatTime');

module.exports = {
  customId: 'duty:start',
  async execute(interaction) {
    if (!canUseMember(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Kamu tidak punya role untuk memakai tombol duty.')], ephemeral: true });
    }

    const result = await startDutyForUser(interaction.user);
    if (!result.ok) {
      return interaction.reply({ embeds: [errorEmbed('Duty gagal dimulai', result.reason)], ephemeral: true });
    }

    const description = [
      `Nama Discord: **${result.member.discord_username}**`,
      `Nama IC: **${result.member.ic_name}**`,
      `Pangkat: **${result.member.rank}**`,
      `Mulai: **${formatTime(result.start)}**`,
      `Minggu: **${result.week.label}**`,
    ].join('\n');

    await interaction.reply({ embeds: [successEmbed('🟢 Duty dimulai', description)], ephemeral: true });

    const guildConfig = getGuildConfig(interaction.guildId);
    const logChannelId = guildConfig.dutyLogChannelId;
    if (logChannelId) {
      const channel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
      if (channel) {
        await channel.send({
          embeds: [successEmbed('🟢 DUTY START', description)],
        });
      }
    }
  },
};
