const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');
const { config, validateBaseConfig } = require('./config');
const logger = require('./utils/logger');

validateBaseConfig();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

client.commands = new Collection();
client.buttons = new Collection();

function loadCommands() {
  const commandsPath = path.join(__dirname, 'commands');
  const folders = fs.readdirSync(commandsPath);

  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    const files = fs.readdirSync(folderPath).filter((file) => file.endsWith('.js'));

    for (const file of files) {
      const command = require(path.join(folderPath, file));
      if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        logger.info(`Command loaded: /${command.data.name}`);
      }
    }
  }
}

function loadButtons() {
  const buttonsPath = path.join(__dirname, 'buttons');
  const files = fs.readdirSync(buttonsPath).filter((file) => file.endsWith('.js'));

  for (const file of files) {
    const button = require(path.join(buttonsPath, file));
    if ('customId' in button && 'execute' in button) {
      client.buttons.set(button.customId, button);
      logger.info(`Button loaded: ${button.customId}`);
    }
  }
}

function loadEvents() {
  const eventsPath = path.join(__dirname, 'events');
  const files = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));

  for (const file of files) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    logger.info(`Event loaded: ${event.name}`);
  }
}

loadCommands();
loadButtons();
loadEvents();

client.login(config.discord.token);
