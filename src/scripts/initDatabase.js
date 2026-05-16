const { initDatabase } = require('../database/db');
const logger = require('../utils/logger');

initDatabase();
logger.info('Database berhasil dibuat / diperbarui.');
process.exit(0);
