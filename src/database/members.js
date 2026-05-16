const { db } = require('./db');
const { now } = require('../utils/formatTime');

function upsertMember({ discordId, discordUsername, icName, rank, division }) {
  const timestamp = now().toISO();
  const stmt = db.prepare(`
    INSERT INTO members (discord_id, discord_username, ic_name, rank, division, status, created_at, updated_at)
    VALUES (@discordId, @discordUsername, @icName, @rank, @division, 'active', @timestamp, @timestamp)
    ON CONFLICT(discord_id) DO UPDATE SET
      discord_username = excluded.discord_username,
      ic_name = excluded.ic_name,
      rank = excluded.rank,
      division = excluded.division,
      status = 'active',
      updated_at = excluded.updated_at
  `);

  stmt.run({ discordId, discordUsername, icName, rank, division, timestamp });
  return getMember(discordId);
}

function updateMember(discordId, patch) {
  const current = getMember(discordId);
  if (!current) return null;

  const next = {
    discordUsername: patch.discordUsername ?? current.discord_username,
    icName: patch.icName ?? current.ic_name,
    rank: patch.rank ?? current.rank,
    division: patch.division ?? current.division,
    status: patch.status ?? current.status,
    updatedAt: now().toISO(),
    discordId,
  };

  db.prepare(`
    UPDATE members
    SET discord_username = @discordUsername,
        ic_name = @icName,
        rank = @rank,
        division = @division,
        status = @status,
        updated_at = @updatedAt
    WHERE discord_id = @discordId
  `).run(next);

  return getMember(discordId);
}

function deactivateMember(discordId) {
  return updateMember(discordId, { status: 'inactive' });
}

function getMember(discordId) {
  return db.prepare('SELECT * FROM members WHERE discord_id = ?').get(discordId);
}

function getActiveMember(discordId) {
  return db.prepare("SELECT * FROM members WHERE discord_id = ? AND status = 'active'").get(discordId);
}

function listMembers(limit = 100) {
  return db.prepare(`
    SELECT * FROM members
    ORDER BY status ASC, division ASC, rank ASC, discord_username ASC
    LIMIT ?
  `).all(limit);
}

module.exports = {
  upsertMember,
  updateMember,
  deactivateMember,
  getMember,
  getActiveMember,
  listMembers,
};
