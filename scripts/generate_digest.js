#!/usr/bin/env node
'use strict';

/**
 * scripts/generate_digest.js
 *
 * Prints a Markdown "Weekly Research Digest" report to stdout, built from
 * docs/TABLE2_RESEARCH_LEDGER.md.
 *
 * Usage:
 *   node scripts/generate_digest.js [--days N]
 *   bash scripts/generate_digest.sh [--days N]
 *
 * --days N   How many days ahead of the reference date counts as
 *            "due soon". Default 7.
 *
 * The reference "today" is read from the LEDGER_DIGEST_TODAY env var
 * (format YYYY-MM-DD) when set, since there's no reliable wall-clock
 * "today" in a sandboxed drafting/CI step; otherwise it falls back to
 * the real current date.
 */

const fs = require('fs');
const path = require('path');
const { parseLedger } = require('./lib/ledger');

const LEDGER_PATH = path.join(__dirname, '..', 'docs', 'TABLE2_RESEARCH_LEDGER.md');

const DUE_COL = 'Due';
const STATUS_COL = 'Status';
const CASH_ENGINE_COL = 'Unblocks which cash engine';
const ID_COL = 'ID';
const THREAD_COL = 'Thread';
const OWNER_COL = 'Owner';

// Rows in these statuses are considered settled and are excluded from the
// "Overdue" section even if their Due date has passed.
const SETTLED_STATUSES = new Set(['done', 'killed']);

/**
 * Parse a small set of CLI args. Currently only --days N / --days=N is
 * recognized; anything else is ignored.
 *
 * @param {string[]} argv
 * @returns {{ days: number }}
 */
function parseArgs(argv) {
  let days = 7;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--days') {
      const next = argv[i + 1];
      const parsed = Number.parseInt(next, 10);
      if (!Number.isNaN(parsed)) {
        days = parsed;
      }
      i++;
    } else if (arg.startsWith('--days=')) {
      const parsed = Number.parseInt(arg.slice('--days='.length), 10);
      if (!Number.isNaN(parsed)) {
        days = parsed;
      }
    }
  }
  return { days };
}

/**
 * Parse a strict "YYYY-MM-DD" date string into a UTC-midnight Date, or
 * null if it isn't a valid calendar date in that exact format.
 *
 * @param {string} str
 * @returns {Date | null}
 */
function parseDateOnly(str) {
  if (!str || typeof str !== 'string') {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  // Guard against e.g. 2026-02-30 silently rolling over to March.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Resolve the reference "today" (UTC midnight) for the digest: from
 * LEDGER_DIGEST_TODAY if set and valid, else the real current date.
 *
 * @returns {Date}
 */
function getReferenceDate() {
  const envValue = process.env.LEDGER_DIGEST_TODAY;
  if (envValue) {
    const parsed = parseDateOnly(envValue);
    if (parsed) {
      return parsed;
    }
    console.error(
      `Warning: LEDGER_DIGEST_TODAY="${envValue}" is not a valid YYYY-MM-DD date; falling back to the current date.`
    );
  }
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

/**
 * @param {Date} date
 * @param {number} n
 * @returns {Date}
 */
function addDays(date, n) {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + n);
  return result;
}

/**
 * Sort rows by Due date ascending, then by the cash-engine column
 * (string comparison). Rows are assumed to already have a parseable Due
 * date (callers filter those out beforehand).
 *
 * @param {Array<Record<string, string>>} rows
 * @returns {Array<Record<string, string>>}
 */
function sortRows(rows) {
  return rows.slice().sort((a, b) => {
    const dueA = parseDateOnly(a[DUE_COL]);
    const dueB = parseDateOnly(b[DUE_COL]);
    const timeDiff = dueA.getTime() - dueB.getTime();
    if (timeDiff !== 0) {
      return timeDiff;
    }
    const cashA = (a[CASH_ENGINE_COL] || '').trim();
    const cashB = (b[CASH_ENGINE_COL] || '').trim();
    if (cashA < cashB) return -1;
    if (cashA > cashB) return 1;
    return 0;
  });
}

/**
 * Render one ledger row as a Markdown bullet.
 *
 * @param {Record<string, string>} row
 * @returns {string}
 */
function renderRowBullet(row) {
  const id = row[ID_COL] || '(no id)';
  const thread = row[THREAD_COL] || '(untitled thread)';
  const owner = row[OWNER_COL] || '(no owner)';
  const due = row[DUE_COL] || '(no due date)';
  const cashEngine = row[CASH_ENGINE_COL] || '(unset)';
  return `- **#${id}** ${thread} — Owner: ${owner}, Due: ${due}, Cash engine: ${cashEngine}`;
}

/**
 * Render a Markdown section: a "## <title>" heading followed by either
 * bulleted rows, or "_None._" if the list is empty.
 *
 * @param {string} title
 * @param {Array<Record<string, string>>} rows
 * @returns {string[]} lines
 */
function renderSection(title, rows) {
  const lines = [`## ${title}`, ''];
  if (rows.length === 0) {
    lines.push('_None._');
  } else {
    for (const row of rows) {
      lines.push(renderRowBullet(row));
    }
  }
  lines.push('');
  return lines;
}

function main() {
  const { days } = parseArgs(process.argv.slice(2));

  let text;
  try {
    text = fs.readFileSync(LEDGER_PATH, 'utf8');
  } catch (err) {
    console.error(`Could not read ledger file at ${LEDGER_PATH}: ${err.message}`);
    process.exit(1);
    return;
  }

  const rows = parseLedger(text);

  const refDate = getReferenceDate();
  const endDate = addDays(refDate, days);

  const overdue = [];
  const dueSoon = [];

  for (const row of rows) {
    const due = parseDateOnly(row[DUE_COL]);
    if (!due) {
      // Skip rows with an unparseable Due date rather than crashing.
      continue;
    }

    const status = (row[STATUS_COL] || '').trim();

    if (due.getTime() < refDate.getTime()) {
      // Overdue only makes sense for rows still in flight.
      if (!SETTLED_STATUSES.has(status)) {
        overdue.push(row);
      }
    } else if (due.getTime() <= endDate.getTime()) {
      dueSoon.push(row);
    }
  }

  const overdueSorted = sortRows(overdue);
  const dueSoonSorted = sortRows(dueSoon);

  const lines = ['# Weekly Research Digest', ''];
  lines.push(...renderSection('Overdue', overdueSorted));
  lines.push(...renderSection(`Due in the next ${days} days`, dueSoonSorted));

  console.log(lines.join('\n').trimEnd() + '\n');
  process.exit(0);
}

main();
