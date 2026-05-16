const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { infoEmbed } = require('../utils/embeds');

function buildDutyPanel() {
  const embed = infoEmbed(
    '📋 DUTY PANEL GTA RP',
    [
      'Gunakan tombol di bawah ini untuk mengatur status duty.',
      '',
      '🟢 **Duty** = mulai duty',
      '🔴 **Off Duty** = selesai duty',
      '📊 **Status Saya** = cek status pribadi',
      '🏆 **Rekap Mingguan** = lihat top duty minggu ini',
    ].join('\n'),
  );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('duty:start')
      .setLabel('Duty')
      .setEmoji('🟢')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('duty:stop')
      .setLabel('Off Duty')
      .setEmoji('🔴')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('duty:status')
      .setLabel('Status Saya')
      .setEmoji('📊')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('duty:weekly')
      .setLabel('Rekap Mingguan')
      .setEmoji('🏆')
      .setStyle(ButtonStyle.Secondary),
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { buildDutyPanel };
