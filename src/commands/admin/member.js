const { SlashCommandBuilder } = require('discord.js');
const { canUseAdmin } = require('../../services/permissionService');
const { upsertMember, updateMember, deactivateMember, getMember, listMembers } = require('../../database/members');
const { successEmbed, errorEmbed, infoEmbed } = require('../../utils/embeds');

function memberLine(member, index = null) {
  const prefix = index !== null ? `${index + 1}. ` : '';
  const status = member.status === 'active' ? 'Aktif' : 'Nonaktif';
  return `${prefix}<@${member.discord_id}> | ${member.ic_name} | ${member.rank} | ${member.division} | ${status}`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('member')
    .setDescription('Kelola anggota duty.')
    .addSubcommand((sub) => sub
      .setName('add')
      .setDescription('Tambah atau aktifkan anggota.')
      .addUserOption((option) => option.setName('user').setDescription('User Discord anggota.').setRequired(true))
      .addStringOption((option) => option.setName('nama_ic').setDescription('Nama karakter IC.').setRequired(true))
      .addStringOption((option) => option.setName('pangkat').setDescription('Pangkat anggota.').setRequired(true))
      .addStringOption((option) => option.setName('divisi').setDescription('Divisi anggota.').setRequired(true)))
    .addSubcommand((sub) => sub
      .setName('edit')
      .setDescription('Edit data anggota.')
      .addUserOption((option) => option.setName('user').setDescription('User Discord anggota.').setRequired(true))
      .addStringOption((option) => option.setName('nama_ic').setDescription('Nama karakter IC baru.').setRequired(false))
      .addStringOption((option) => option.setName('pangkat').setDescription('Pangkat baru.').setRequired(false))
      .addStringOption((option) => option.setName('divisi').setDescription('Divisi baru.').setRequired(false))
      .addStringOption((option) => option.setName('status').setDescription('Status anggota.').setRequired(false).addChoices(
        { name: 'Aktif', value: 'active' },
        { name: 'Nonaktif', value: 'inactive' },
      )))
    .addSubcommand((sub) => sub
      .setName('remove')
      .setDescription('Nonaktifkan anggota.')
      .addUserOption((option) => option.setName('user').setDescription('User Discord anggota.').setRequired(true)))
    .addSubcommand((sub) => sub
      .setName('info')
      .setDescription('Lihat detail anggota.')
      .addUserOption((option) => option.setName('user').setDescription('User Discord anggota.').setRequired(true)))
    .addSubcommand((sub) => sub
      .setName('list')
      .setDescription('Lihat daftar anggota.')
      .addIntegerOption((option) => option.setName('limit').setDescription('Jumlah data yang ditampilkan.').setMinValue(1).setMaxValue(50).setRequired(false))),

  async execute(interaction) {
    if (!canUseAdmin(interaction.member, interaction.guildId)) {
      return interaction.reply({ embeds: [errorEmbed('Akses ditolak', 'Command ini hanya untuk admin duty.')], ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();

    if (sub === 'add') {
      const user = interaction.options.getUser('user');
      const icName = interaction.options.getString('nama_ic');
      const rank = interaction.options.getString('pangkat');
      const division = interaction.options.getString('divisi');

      const member = upsertMember({
        discordId: user.id,
        discordUsername: user.username,
        icName,
        rank,
        division,
      });

      return interaction.reply({ embeds: [successEmbed('Anggota tersimpan', memberLine(member))], ephemeral: true });
    }

    if (sub === 'edit') {
      const user = interaction.options.getUser('user');
      const current = getMember(user.id);
      if (!current) return interaction.reply({ embeds: [errorEmbed('Tidak ditemukan', 'Anggota ini belum terdaftar.')], ephemeral: true });

      const member = updateMember(user.id, {
        discordUsername: user.username,
        icName: interaction.options.getString('nama_ic') ?? undefined,
        rank: interaction.options.getString('pangkat') ?? undefined,
        division: interaction.options.getString('divisi') ?? undefined,
        status: interaction.options.getString('status') ?? undefined,
      });

      return interaction.reply({ embeds: [successEmbed('Anggota diperbarui', memberLine(member))], ephemeral: true });
    }

    if (sub === 'remove') {
      const user = interaction.options.getUser('user');
      const member = deactivateMember(user.id);
      if (!member) return interaction.reply({ embeds: [errorEmbed('Tidak ditemukan', 'Anggota ini belum terdaftar.')], ephemeral: true });
      return interaction.reply({ embeds: [successEmbed('Anggota dinonaktifkan', memberLine(member))], ephemeral: true });
    }

    if (sub === 'info') {
      const user = interaction.options.getUser('user');
      const member = getMember(user.id);
      if (!member) return interaction.reply({ embeds: [errorEmbed('Tidak ditemukan', 'Anggota ini belum terdaftar.')], ephemeral: true });
      return interaction.reply({ embeds: [infoEmbed('Detail Anggota', memberLine(member))], ephemeral: true });
    }

    if (sub === 'list') {
      const limit = interaction.options.getInteger('limit') || 20;
      const rows = listMembers(limit);
      const description = rows.length ? rows.map(memberLine).join('\n') : 'Belum ada anggota.';
      return interaction.reply({ embeds: [infoEmbed('Daftar Anggota', description)], ephemeral: true });
    }
  },
};
