const { SlashCommandBuilder } = require('discord.js');
const { canUseAdmin } = require('../../services/permissionService');
const { listActiveDuties } = require('../../database/duty');
const { forceStopDuty } = require('../../services/dutyService');
const { minutesToText } = require('../../services/durationService');
const { minutesBetween, now, parseISO, formatTime } = require('../../utils/formatTime');
const { successEmbed, errorEmbed, infoEmbed, warningEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dutyadmin')
    .setDescription('Command admin untuk mengelola duty aktif.')
    .addSubcommand((sub) => sub
      .setName('active')
      .setDescription('Lihat anggota yang sedang duty.'))
    .addSubcommand((sub) => sub
      .setName('forcestop')
      .setDescription('Paksa off duty anggota.')
      .addUserOption((option) => option.setName('user').setDescription('Anggota yang akan di-force stop.').setRequired(true))
      .addStringOption((option) => option.setName('alasan').setDescription('Alasan force stop.').setRequired(false))),

  async execute(interaction) {
    if (!canUseAdmin(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Command ini hanya untuk admin duty.')], ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();

    if (sub === 'active') {
      const rows = listActiveDuties();
      const description = rows.length === 0
        ? 'Tidak ada anggota yang sedang duty.'
        : rows.map((row, index) => {
          const running = minutesToText(minutesBetween(row.start_time, now().toISO()));
          return `${index + 1}. <@${row.discord_id}> | ${row.ic_name} | mulai ${formatTime(parseISO(row.start_time))} | ${running}`;
        }).join('\n');

      return interaction.reply({ embeds: [infoEmbed('Anggota Sedang Duty', description)], ephemeral: true });
    }

    if (sub === 'forcestop') {
      await interaction.deferReply({ ephemeral: true });
      const user = interaction.options.getUser('user');
      const reason = interaction.options.getString('alasan') || 'Force stop oleh admin';
      const result = await forceStopDuty(user.id, reason);

      if (!result.ok) {
        return interaction.editReply({ embeds: [errorEmbed('Force stop gagal', result.reason)] });
      }

      const description = [
        `Anggota: <@${user.id}>`,
        `Nama IC: **${result.member.ic_name}**`,
        `Mulai: **${formatTime(parseISO(result.log.start_time))}**`,
        `Selesai: **${formatTime(parseISO(result.log.end_time))}**`,
        `Durasi: **${result.durationText}**`,
        `Alasan: **${reason}**`,
        result.sheetsEnabled ? 'Data berhasil masuk ke Google Spreadsheet.' : 'Google Sheets belum aktif, data hanya tersimpan di SQLite.',
      ].join('\n');

      const embed = result.overMaxDuration
        ? warningEmbed('Force stop selesai dengan warning', description)
        : successEmbed('Force stop selesai', description);

      return interaction.editReply({ embeds: [embed] });
    }
  },
};
