const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');
const { config, validateBaseConfig } = require('./config');
const logger = require('./utils/logger');

validateBaseConfig();

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const folders = fs.readdirSync(commandsPath);

for (const folder of folders) {
  const folderPath = path.join(commandsPath, folder);
  const files = fs.readdirSync(folderPath).filter((file) => file.endsWith('.js'));

  for (const file of files) {
    const command = require(path.join(folderPath, file));
    if ('data' in command && 'execute' in command) {
      commands.push(command.data.toJSON());
    }
  }
}

const rest = new REST({ version: '10' }).setToken(config.discord.token);

async function main() {
  try {
    logger.info(`Mendaftarkan ${commands.length} slash command admin...`);

    if (config.discord.guildId) {
      await rest.put(
        Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId),
        { body: commands },
      );
      logger.info('Slash command berhasil didaftarkan ke guild/server.');
    } else {
      await rest.put(
        Routes.applicationCommands(config.discord.clientId),
        { body: commands },
      );
      logger.info('Slash command berhasil didaftarkan secara global. Global command bisa butuh waktu lebih lama muncul.');
    }
  } catch (err) {
    logger.error('Gagal deploy command.', err);
    process.exit(1);
  }
}

main();
