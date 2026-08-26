#!/usr/bin/env node
'use strict';

/**
 * scripts/check-ledger.js
 *
 * CI checker for docs/TABLE2_RESEARCH_LEDGER.md.
 *
 * Validates every row of the research ledger table and collects ALL
 * violations before reporting (rather than stopping at the first). Exits
 * non-zero if:
 *   - the ledger file or its table cannot be found / is empty, or
 *   - any row fails validation.
 *
 * Usage: node scripts/check-ledger.js
 * (Path to the ledger is resolved relative to this script's location, so
 * it works no matter what directory it's invoked from.)
 */

const fs = require('fs');
const path = require('path');
const { parseLedger, splitCashEngines } = require('./lib/ledger');

const LEDGER_PATH = path.join(__dirname, '..', 'docs', 'TABLE2_RESEARCH_LEDGER.md');

const VALID_STATUSES = new Set(['active', 'needed', 'blocked', 'done', 'killed']);
const VALID_CASH_ENGINES = new Set(['A', 'B', 'C', 'D', 'E']);

const ID_COL = 'ID';
const STATUS_COL = 'Status';
const CASH_ENGINE_COL = 'Unblocks which cash engine';
const OWNER_COL = 'Owner';
const KILL_CRITERIA_COL = 'Kill criteria';

function main() {
  let text;
  try {
    text = fs.readFileSync(LEDGER_PATH, 'utf8');
  } catch (err) {
    console.error(`✗ Could not read ledger file at ${LEDGER_PATH}: ${err.message}`);
    console.error('✗ The research ledger is missing. CI cannot pass without it.');
    process.exit(1);
    return;
  }

  const rows = parseLedger(text);

  if (!rows || rows.length === 0) {
    console.error(
      `✗ No markdown table rows were found in ${LEDGER_PATH}. ` +
        'Expected a header row, a "|---|...|" separator row, and at least one data row.'
    );
    process.exit(1);
    return;
  }

  const errors = [];
  const seenIds = new Map(); // id -> first line number seen

  for (const row of rows) {
    const rawId = row[ID_COL];
    const id = rawId ? rawId.trim() : '';
    const label = id !== '' ? `ID ${id}` : `line ${row.__line}`;

    // a. Status is present and valid.
    const status = row[STATUS_COL];
    if (!status || status.trim() === '') {
      errors.push(`[${label}, line ${row.__line}] "Status" is missing/empty.`);
    } else if (!VALID_STATUSES.has(status.trim())) {
      errors.push(
        `[${label}, line ${row.__line}] "Status" value "${status}" is invalid; must be one of: ${[...VALID_STATUSES].join(', ')}.`
      );
    }

    // b. Unblocks which cash engine is present and every token is valid.
    const cashRaw = row[CASH_ENGINE_COL];
    if (!cashRaw || cashRaw.trim() === '') {
      errors.push(`[${label}, line ${row.__line}] "${CASH_ENGINE_COL}" is missing/empty.`);
    } else {
      const tokens = splitCashEngines(cashRaw);
      if (tokens.length === 0) {
        errors.push(
          `[${label}, line ${row.__line}] "${CASH_ENGINE_COL}" value "${cashRaw}" has no usable tokens.`
        );
      }
      for (const token of tokens) {
        if (!VALID_CASH_ENGINES.has(token)) {
          errors.push(
            `[${label}, line ${row.__line}] "${CASH_ENGINE_COL}" token "${token}" (from "${cashRaw}") is invalid; must be one or more of: A, B, C, D, E.`
          );
        }
      }
    }

    // c. Owner is present and non-empty.
    const owner = row[OWNER_COL];
    if (!owner || owner.trim() === '') {
      errors.push(`[${label}, line ${row.__line}] "Owner" is missing/empty.`);
    }

    // d. Kill criteria is present and non-empty.
    const killCriteria = row[KILL_CRITERIA_COL];
    if (!killCriteria || killCriteria.trim() === '') {
      errors.push(`[${label}, line ${row.__line}] "Kill criteria" is missing/empty.`);
    }

    // e. ID is present and unique.
    if (id === '') {
      errors.push(`[line ${row.__line}] "ID" is missing/empty.`);
    } else if (seenIds.has(id)) {
      errors.push(
        `[ID ${id}, line ${row.__line}] Duplicate ID; first seen at line ${seenIds.get(id)}.`
      );
    } else {
      seenIds.set(id, row.__line);
    }
  }

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(`✗ ${error}`);
    }
    console.error(`\n✗ ${errors.length} violation(s) found across ${rows.length} row(s).`);
    process.exit(1);
    return;
  }

  console.log(`✓ ${rows.length} rows validated`);
  process.exit(0);
}

main();
