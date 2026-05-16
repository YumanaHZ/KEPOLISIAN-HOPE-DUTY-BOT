const { getUserStatus } = require('../services/dutyService');
const { canUseMember } = require('../services/permissionService');
const { minutesToText } = require('../services/durationService');
const { now, minutesBetween, formatTime } = require('../utils/formatTime');
const { infoEmbed, errorEmbed } = require('../utils/embeds');

module.exports = {
  customId: 'duty:status',
  async execute(interaction) {
    if (!canUseMember(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Kamu tidak punya role untuk memakai tombol duty.')], ephemeral: true });
    }

    const status = getUserStatus(interaction.user.id);
    if (!status.member) {
      return interaction.reply({ embeds: [errorEmbed('Belum terdaftar', 'Kamu belum terdaftar sebagai anggota aktif.')], ephemeral: true });
    }

    if (status.active) {
      const runningMinutes = minutesBetween(status.active.start_time, now().toISO());
      const description = [
        'Status: **Sedang Duty**',
        `Mulai: **${formatTime(require('../utils/formatTime').parseISO(status.active.start_time))}**`,
        `Durasi berjalan: **${minutesToText(runningMinutes)}**`,
        `Minggu: **${status.week.label}**`,
      ].join('\n');

      return interaction.reply({ embeds: [infoEmbed('📊 Status Saya', description)], ephemeral: true });
    }

    const description = [
      'Status: **Tidak sedang duty**',
      `Total minggu ini: **${minutesToText(status.weeklyTotal.total_minutes)}**`,
      `Jumlah sesi minggu ini: **${status.weeklyTotal.sessions}**`,
      `Minggu: **${status.week.label}**`,
    ].join('\n');

    return interaction.reply({ embeds: [infoEmbed('📊 Status Saya', description)], ephemeral: true });
  },
};
