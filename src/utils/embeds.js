const { EmbedBuilder } = require('discord.js');

function baseEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description || null)
    .setTimestamp(new Date());
}

function successEmbed(title, description) {
  return baseEmbed(title, description).setColor(0x2ecc71);
}

function errorEmbed(title, description) {
  return baseEmbed(title, description).setColor(0xe74c3c);
}

function infoEmbed(title, description) {
  return baseEmbed(title, description).setColor(0x3498db);
}

function warningEmbed(title, description) {
  return baseEmbed(title, description).setColor(0xf1c40f);
}

module.exports = { successEmbed, errorEmbed, infoEmbed, warningEmbed };
