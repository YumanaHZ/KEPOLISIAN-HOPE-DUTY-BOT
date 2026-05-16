const { SlashCommandBuilder } = require('discord.js');
const { canUseAdmin } = require('../../services/permissionService');
const { getWeeklySummaryNow } = require('../../services/dutyService');
const { getWeeklySummary } = require('../../database/duty');
const { getWeekRange } = require('../../services/weekService');
const { minutesToText } = require('../../services/durationService');
const { updateWeeklySummary, ensureWeeklySheet } = require('../../services/googleSheets');
const { infoEmbed, errorEmbed, successEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rekap')
    .setDescription('Lihat dan update rekap duty.')
    .addSubcommand((sub) => sub
      .setName('weekly')
      .setDescription('Lihat rekap duty minggu ini.')
      .addIntegerOption((option) => option.setName('limit').setDescription('Jumlah data yang ditampilkan.').setMinValue(1).setMaxValue(50).setRequired(false)))
    .addSubcommand((sub) => sub
      .setName('syncsheet')
      .setDescription('Update ulang rekap mingguan ke Google Spreadsheet.')),

  async execute(interaction) {
    if (!canUseAdmin(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Command ini hanya untuk admin duty.')], ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();

    if (sub === 'weekly') {
      const limit = interaction.options.getInteger('limit') || 10;
      const { week, rows } = getWeeklySummaryNow(limit);
      const description = rows.length === 0
        ? `Periode: **${week.label}**\n\nBelum ada data duty selesai minggu ini.`
        : [
          `Periode: **${week.label}**`,
          '',
          ...rows.map((row, index) => `${index + 1}. <@${row.discord_id}> | ${row.ic_name} | **${minutesToText(row.total_minutes)}** | ${row.sessions} sesi`),
        ].join('\n');

      return interaction.reply({ embeds: [infoEmbed('Rekap Duty Mingguan', description)], ephemeral: true });
    }

    if (sub === 'syncsheet') {
      await interaction.deferReply({ ephemeral: true });
      const week = getWeekRange();
      const rows = getWeeklySummary(week.startISO, week.endISO, 500);
      await ensureWeeklySheet(week.title);
      const result = await updateWeeklySummary(week.title, rows);
      if (!result.enabled) {
        return interaction.editReply({ embeds: [errorEmbed('Google Sheets belum aktif', 'Cek SPREADSHEET_ID dan service-account.json di project bot.')] });
      }
      return interaction.editReply({ embeds: [successEmbed('Rekap tersinkron', `Rekap minggu **${week.label}** berhasil diupdate ke sheet **${week.title}**.`)] });
    }
  },
};
