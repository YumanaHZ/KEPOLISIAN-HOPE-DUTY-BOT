const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config();

const dataDir = process.env.DATA_DIR || './data';

const config = {
  discord: {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.CLIENT_ID,
    guildId: process.env.GUILD_ID || null,
  },
  roles: {
    adminRoleId: process.env.ADMIN_ROLE_ID || null,
    memberRoleId: process.env.MEMBER_ROLE_ID || null,
  },
  channels: {
    dutyLogChannelId: process.env.DUTY_LOG_CHANNEL_ID || null,
    rekapChannelId: process.env.REKAP_CHANNEL_ID || null,
  },
  google: {
    spreadsheetId: process.env.SPREADSHEET_ID || null,
    credentialsPath: process.env.GOOGLE_CREDENTIALS_PATH || './service-account.json',
    serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || null,
    privateKey: process.env.GOOGLE_PRIVATE_KEY ? process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n') : null,
  },
  system: {
    timezone: process.env.TIMEZONE || 'Asia/Jakarta',
    maxDutyHours: Number(process.env.MAX_DUTY_HOURS || 12),
    dataDir,
    databasePath: path.join(dataDir, 'database.sqlite'),
  },
};

function validateBaseConfig() {
  const missing = [];
  if (!config.discord.token) missing.push('DISCORD_TOKEN');
  if (!config.discord.clientId) missing.push('CLIENT_ID');

  if (missing.length > 0) {
    throw new Error(`Env belum lengkap: ${missing.join(', ')}`);
  }
}

module.exports = { config, validateBaseConfig };
