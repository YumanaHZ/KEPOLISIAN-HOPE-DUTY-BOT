const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { canUseAdmin } = require('../../services/permissionService');
const { setSetting } = require('../../database/settings');
const { buildDutyPanel } = require('../../components/dutyPanel');
const { successEmbed, errorEmbed, infoEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Setup bot duty.')
    .addSubcommand((sub) => sub
      .setName('panel')
      .setDescription('Kirim panel tombol Duty ke channel tertentu.')
      .addChannelOption((option) => option
        .setName('channel')
        .setDescription('Channel untuk panel duty.')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)))
    .addSubcommand((sub) => sub
      .setName('config')
      .setDescription('Atur role dan channel bot duty.')
      .addRoleOption((option) => option
        .setName('admin_role')
        .setDescription('Role admin duty.')
        .setRequired(false))
      .addRoleOption((option) => option
        .setName('member_role')
        .setDescription('Role anggota yang boleh duty.')
        .setRequired(false))
      .addChannelOption((option) => option
        .setName('duty_log_channel')
        .setDescription('Channel log start/stop duty.')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false))
      .addChannelOption((option) => option
        .setName('rekap_channel')
        .setDescription('Channel rekap duty.')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false))),

  async execute(interaction) {
    if (!canUseAdmin(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Command ini hanya untuk admin duty.')], ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();

    if (sub === 'panel') {
      const channel = interaction.options.getChannel('channel');
      await channel.send(buildDutyPanel());
      setSetting(interaction.guildId, 'duty_panel_channel_id', channel.id);
      return interaction.reply({ embeds: [successEmbed('Panel dibuat', `Panel duty berhasil dikirim ke ${channel}.`)], ephemeral: true });
    }

    if (sub === 'config') {
      const adminRole = interaction.options.getRole('admin_role');
      const memberRole = interaction.options.getRole('member_role');
      const logChannel = interaction.options.getChannel('duty_log_channel');
      const rekapChannel = interaction.options.getChannel('rekap_channel');

      if (adminRole) setSetting(interaction.guildId, 'admin_role_id', adminRole.id);
      if (memberRole) setSetting(interaction.guildId, 'member_role_id', memberRole.id);
      if (logChannel) setSetting(interaction.guildId, 'duty_log_channel_id', logChannel.id);
      if (rekapChannel) setSetting(interaction.guildId, 'rekap_channel_id', rekapChannel.id);

      const lines = [
        adminRole ? `Admin role: ${adminRole}` : null,
        memberRole ? `Member role: ${memberRole}` : null,
        logChannel ? `Duty log channel: ${logChannel}` : null,
        rekapChannel ? `Rekap channel: ${rekapChannel}` : null,
      ].filter(Boolean);

      return interaction.reply({
        embeds: [infoEmbed('Config tersimpan', lines.length ? lines.join('\n') : 'Tidak ada config yang diubah.')],
        ephemeral: true,
      });
    }
  },
};
