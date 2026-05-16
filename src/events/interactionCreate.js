const logger = require('../utils/logger');
const { errorEmbed } = require('../utils/embeds');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }

      if (interaction.isButton()) {
        const button = client.buttons.get(interaction.customId);
        if (!button) {
          return interaction.reply({ embeds: [errorEmbed('Tombol tidak dikenal', 'Tombol ini tidak terdaftar di bot.')], ephemeral: true });
        }
        await button.execute(interaction, client);
      }
    } catch (err) {
      logger.error('Gagal memproses interaction.', err);
      const payload = { embeds: [errorEmbed('Terjadi error', 'Ada error saat memproses request. Cek console/log bot.')], ephemeral: true };

      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(payload).catch(() => null);
      } else {
        await interaction.reply(payload).catch(() => null);
      }
    }
  },
};
