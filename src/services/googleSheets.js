const fs = require('node:fs');
const { google } = require('googleapis');
const { config } = require('../config');
const { minutesToText } = require('./durationService');
const { formatDate, formatTime, parseISO } = require('../utils/formatTime');
const logger = require('../utils/logger');

const LOG_START_ROW = 5;
const SUMMARY_START_ROW = 5;

const LOG_HEADERS = [
  'NO',
  'TANGGAL',
  'DISCORD ID',
  'NAMA DISCORD',
  'NAMA IC',
  'DIVISI',
  'PANGKAT',
  'MULAI DUTY',
  'SELESAI DUTY',
  'DURASI DUTY',
];

const SUMMARY_HEADERS = [
  'NO',
  'DISCORD ID',
  'NAMA DISCORD',
  'NAMA IC',
  'DIVISI',
  'PANGKAT',
  'TOTAL DUTY',
  'JUMLAH SESI',
];

let sheetsClient = null;

function isSheetsEnabled() {
  return Boolean(
    config.google.spreadsheetId
    && (
      fs.existsSync(config.google.credentialsPath)
      || (config.google.serviceAccountEmail && config.google.privateKey)
    ),
  );
}

function getAuth() {
  if (fs.existsSync(config.google.credentialsPath)) {
    return new google.auth.GoogleAuth({
      keyFile: config.google.credentialsPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
  }

  return new google.auth.JWT({
    email: config.google.serviceAccountEmail,
    key: config.google.privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

function getSheetsClient() {
  if (!isSheetsEnabled()) return null;
  if (!sheetsClient) {
    sheetsClient = google.sheets({ version: 'v4', auth: getAuth() });
  }
  return sheetsClient;
}

function quoteSheetName(sheetName) {
  return `'${String(sheetName).replace(/'/g, "''")}'`;
}

function asText(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function titleFromSheetName(sheetName) {
  const period = String(sheetName)
    .replace(/^Duty\s+/i, '')
    .replace(/\s+s\/d\s+/i, ' - ')
    .toUpperCase();

  return `WEEKLY DUTY REPORT [ ${period} ] - HAPPY DUTY OFFICER !`;
}

async function getSpreadsheetSheets(sheets) {
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: config.google.spreadsheetId });
  return spreadsheet.data.sheets || [];
}

async function getSheetInfo(sheets, sheetName) {
  const allSheets = await getSpreadsheetSheets(sheets);
  const target = allSheets.find((sheet) => sheet.properties?.title === sheetName);
  if (!target) return null;
  return {
    sheetId: target.properties.sheetId,
    title: target.properties.title,
  };
}

async function createSheetIfNeeded(sheets, sheetName) {
  const existing = await getSheetInfo(sheets, sheetName);
  if (existing) return { created: false, sheetId: existing.sheetId };

  const response = await sheets.spreadsheets.batchUpdate({
    spreadsheetId: config.google.spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: {
              title: sheetName,
              gridProperties: {
                rowCount: 1000,
                columnCount: 19,
                frozenRowCount: 4,
              },
            },
          },
        },
      ],
    },
  });

  const sheetId = response.data.replies?.[0]?.addSheet?.properties?.sheetId;
  return { created: true, sheetId };
}

async function migrateLegacySheetIfNeeded(sheets, sheetName) {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.google.spreadsheetId,
    range: `${quoteSheetName(sheetName)}!A1:I1000`,
  });

  const rows = response.data.values || [];
  const firstCell = String(rows[0]?.[0] || '').trim().toUpperCase();

  // Layout lama: header langsung di A1 = No. Layout baru: judul di A1 dan header di A4.
  if (firstCell !== 'NO') return;

  const oldDataRows = rows.slice(1).filter((row) => row.some((cell) => String(cell || '').trim() !== ''));
  const migratedRows = oldDataRows.map((row, index) => [
    row[0] || index + 1,
    row[1] || '',
    asText(row[2]),
    row[3] || '',
    row[4] || '',
    '',
    row[5] || '',
    row[6] || '',
    row[7] || '',
    row[8] || '',
  ]);

  await sheets.spreadsheets.values.clear({
    spreadsheetId: config.google.spreadsheetId,
    range: `${quoteSheetName(sheetName)}!A1:S1000`,
  });

  if (migratedRows.length > 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: config.google.spreadsheetId,
      range: `${quoteSheetName(sheetName)}!A${LOG_START_ROW}:J${LOG_START_ROW + migratedRows.length - 1}`,
      valueInputOption: 'RAW',
      requestBody: { values: migratedRows },
    });
  }
}

function createStyleRequests(sheetId) {
  const softGreen = { red: 0.74, green: 0.86, blue: 0.67 };
  const darkGreen = { red: 0.38, green: 0.62, blue: 0.28 };
  const lightBlue = { red: 0.86, green: 0.93, blue: 0.98 };
  const lightCream = { red: 1.0, green: 0.93, blue: 0.84 };
  const white = { red: 1, green: 1, blue: 1 };
  const black = { red: 0, green: 0, blue: 0 };
  const lightGray = { red: 0.94, green: 0.94, blue: 0.94 };

  const solidBorder = {
    style: 'SOLID',
    width: 1,
    color: black,
  };

  return [
    {
      updateSheetProperties: {
        properties: {
          sheetId,
          gridProperties: {
            frozenRowCount: 4,
            frozenColumnCount: 0,
          },
        },
        fields: 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount',
      },
    },
    {
      unmergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 10 },
      },
    },
    {
      unmergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 11, endColumnIndex: 19 },
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 10 },
        mergeType: 'MERGE_ALL',
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 11, endColumnIndex: 19 },
        mergeType: 'MERGE_ALL',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 10 },
        cell: {
          userEnteredFormat: {
            backgroundColor: softGreen,
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            textFormat: { bold: true, italic: true, fontSize: 14, foregroundColor: black },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 2, startColumnIndex: 11, endColumnIndex: 19 },
        cell: {
          userEnteredFormat: {
            backgroundColor: softGreen,
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            textFormat: { bold: true, italic: true, fontSize: 14, foregroundColor: black },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 3, endRowIndex: 4, startColumnIndex: 0, endColumnIndex: 10 },
        cell: {
          userEnteredFormat: {
            backgroundColor: darkGreen,
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
            textFormat: { bold: true, fontSize: 10, foregroundColor: white },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,wrapStrategy,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 3, endRowIndex: 4, startColumnIndex: 11, endColumnIndex: 19 },
        cell: {
          userEnteredFormat: {
            backgroundColor: darkGreen,
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
            textFormat: { bold: true, fontSize: 10, foregroundColor: white },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,wrapStrategy,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 10 },
        cell: {
          userEnteredFormat: {
            backgroundColor: lightBlue,
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
            textFormat: { bold: true, fontSize: 10, foregroundColor: black },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,verticalAlignment,wrapStrategy,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 11, endColumnIndex: 19 },
        cell: {
          userEnteredFormat: {
            backgroundColor: lightCream,
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
            textFormat: { bold: true, fontSize: 10, foregroundColor: black },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,verticalAlignment,wrapStrategy,textFormat)',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 3 },
        cell: { userEnteredFormat: { horizontalAlignment: 'CENTER' } },
        fields: 'userEnteredFormat.horizontalAlignment',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 6, endColumnIndex: 10 },
        cell: { userEnteredFormat: { horizontalAlignment: 'CENTER' } },
        fields: 'userEnteredFormat.horizontalAlignment',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 11, endColumnIndex: 19 },
        cell: { userEnteredFormat: { horizontalAlignment: 'CENTER' } },
        fields: 'userEnteredFormat.horizontalAlignment',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 4, endRowIndex: 1000, startColumnIndex: 13, endColumnIndex: 15 },
        cell: { userEnteredFormat: { horizontalAlignment: 'LEFT' } },
        fields: 'userEnteredFormat.horizontalAlignment',
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 10, endColumnIndex: 11 },
        cell: { userEnteredFormat: { backgroundColor: lightGray } },
        fields: 'userEnteredFormat.backgroundColor',
      },
    },
    {
      updateBorders: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 10 },
        top: solidBorder,
        bottom: solidBorder,
        left: solidBorder,
        right: solidBorder,
        innerHorizontal: solidBorder,
        innerVertical: solidBorder,
      },
    },
    {
      updateBorders: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 11, endColumnIndex: 19 },
        top: solidBorder,
        bottom: solidBorder,
        left: solidBorder,
        right: solidBorder,
        innerHorizontal: solidBorder,
        innerVertical: solidBorder,
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 2 },
        properties: { pixelSize: 36 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 3, endIndex: 4 },
        properties: { pixelSize: 38 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 48 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 1, endIndex: 2 },
        properties: { pixelSize: 105 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 2, endIndex: 3 },
        properties: { pixelSize: 170 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 3, endIndex: 6 },
        properties: { pixelSize: 155 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 6, endIndex: 10 },
        properties: { pixelSize: 115 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 10, endIndex: 11 },
        properties: { pixelSize: 28 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 11, endIndex: 12 },
        properties: { pixelSize: 48 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 12, endIndex: 13 },
        properties: { pixelSize: 170 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 13, endIndex: 17 },
        properties: { pixelSize: 145 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 17, endIndex: 19 },
        properties: { pixelSize: 115 },
        fields: 'pixelSize',
      },
    },
  ];
}

async function formatWeeklySheet(sheets, sheetId) {
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: config.google.spreadsheetId,
    requestBody: {
      requests: createStyleRequests(sheetId),
    },
  });
}

async function writeWeeklyLayout(sheets, sheetName) {
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: config.google.spreadsheetId,
    requestBody: {
      valueInputOption: 'RAW',
      data: [
        {
          range: `${quoteSheetName(sheetName)}!A1:J2`,
          values: [[titleFromSheetName(sheetName)]],
        },
        {
          range: `${quoteSheetName(sheetName)}!L1:S2`,
          values: [['REKAP TOTAL DUTY MINGGUAN']],
        },
        {
          range: `${quoteSheetName(sheetName)}!A4:J4`,
          values: [LOG_HEADERS],
        },
        {
          range: `${quoteSheetName(sheetName)}!L4:S4`,
          values: [SUMMARY_HEADERS],
        },
      ],
    },
  });
}

async function ensureWeeklySheet(sheetName) {
  const sheets = getSheetsClient();
  if (!sheets) return { enabled: false, created: false };

  const { created, sheetId } = await createSheetIfNeeded(sheets, sheetName);
  await migrateLegacySheetIfNeeded(sheets, sheetName);
  await writeWeeklyLayout(sheets, sheetName);
  await formatWeeklySheet(sheets, sheetId);

  return { enabled: true, created };
}

async function appendDutyLog(sheetName, row) {
  const sheets = getSheetsClient();
  if (!sheets) return { enabled: false };

  await ensureWeeklySheet(sheetName);

  await sheets.spreadsheets.values.append({
    spreadsheetId: config.google.spreadsheetId,
    range: `${quoteSheetName(sheetName)}!A${LOG_START_ROW}:J`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [row],
    },
  });

  return { enabled: true };
}

async function updateWeeklySummary(sheetName, summaryRows) {
  const sheets = getSheetsClient();
  if (!sheets) return { enabled: false };

  await ensureWeeklySheet(sheetName);

  const values = summaryRows.map((row, index) => [
    index + 1,
    asText(row.discord_id),
    row.discord_username || '',
    row.ic_name || '',
    row.division || '',
    row.rank || '',
    minutesToText(row.total_minutes || 0),
    row.sessions || 0,
  ]);

  const totalMinutes = summaryRows.reduce((total, row) => total + Number(row.total_minutes || 0), 0);
  const totalSessions = summaryRows.reduce((total, row) => total + Number(row.sessions || 0), 0);

  const footerRow = values.length > 0
    ? [['', '', '', '', '', 'TOTAL SEMUA DUTY', minutesToText(totalMinutes), `${totalSessions} sesi`]]
    : [];

  await sheets.spreadsheets.values.clear({
    spreadsheetId: config.google.spreadsheetId,
    range: `${quoteSheetName(sheetName)}!L${SUMMARY_START_ROW}:S1000`,
  });

  if (values.length > 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: config.google.spreadsheetId,
      range: `${quoteSheetName(sheetName)}!L${SUMMARY_START_ROW}:S${SUMMARY_START_ROW + values.length - 1}`,
      valueInputOption: 'RAW',
      requestBody: { values },
    });
  }

  if (footerRow.length > 0) {
    const footerStartRow = SUMMARY_START_ROW + values.length + 1;
    await sheets.spreadsheets.values.update({
      spreadsheetId: config.google.spreadsheetId,
      range: `${quoteSheetName(sheetName)}!L${footerStartRow}:S${footerStartRow}`,
      valueInputOption: 'RAW',
      requestBody: { values: footerRow },
    });
  }

  return { enabled: true };
}

async function appendLogAndSummary({ log, no, summaryRows }) {
  if (!isSheetsEnabled()) {
    logger.warn('Google Sheets belum aktif. Data hanya tersimpan di SQLite.');
    return { enabled: false };
  }

  const start = parseISO(log.start_time || log.startTime);
  const end = parseISO(log.end_time || log.endTime);

  const row = [
    no,
    formatDate(start),
    asText(log.discord_id || log.discordId),
    log.discord_username || log.discordUsername || '',
    log.ic_name || log.icName || '',
    log.division || '',
    log.rank || '',
    formatTime(start),
    formatTime(end),
    log.duration_text || log.durationText || '',
  ];

  await appendDutyLog(log.sheet_name || log.sheetName, row);
  await updateWeeklySummary(log.sheet_name || log.sheetName, summaryRows);

  return { enabled: true };
}

module.exports = {
  isSheetsEnabled,
  ensureWeeklySheet,
  appendDutyLog,
  updateWeeklySummary,
  appendLogAndSummary,
};
