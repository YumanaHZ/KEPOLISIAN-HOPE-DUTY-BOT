const { getWeeklySummaryNow } = require('../services/dutyService');
const { minutesToText } = require('../services/durationService');
const { infoEmbed } = require('../utils/embeds');

module.exports = {
  customId: 'duty:weekly',
  async execute(interaction) {
    const { week, rows } = getWeeklySummaryNow(10);

    const description = rows.length === 0
      ? `Periode: **${week.label}**\n\nBelum ada data duty selesai minggu ini.`
      : [
        `Periode: **${week.label}**`,
        '',
        ...rows.map((row, index) => `${index + 1}. **${row.discord_username}** / ${row.ic_name} — **${minutesToText(row.total_minutes)}**`),
      ].join('\n');

    return interaction.reply({ embeds: [infoEmbed('🏆 Rekap Duty Mingguan', description)], ephemeral: true });
  },
};
