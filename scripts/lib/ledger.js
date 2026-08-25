'use strict';

/**
 * scripts/lib/ledger.js
 *
 * Small, dependency-free helpers for parsing the markdown "research ledger"
 * table (docs/TABLE2_RESEARCH_LEDGER.md) shared by scripts/check-ledger.js
 * and scripts/generate_digest.js.
 *
 * The parser is intentionally column-order-agnostic: it reads the header
 * row to learn column names, then keys every data row object by those
 * names. That means reordering columns in the markdown file does not break
 * either consumer script.
 */

/**
 * Does this line look like a markdown table row, i.e. (after trimming)
 * does it start with "|"?
 *
 * @param {string} line
 * @returns {boolean}
 */
function isTableRow(line) {
  return typeof line === 'string' && line.trim().startsWith('|');
}

/**
 * Split one markdown table row line into an array of raw cell strings.
 * Strips a single optional leading/trailing "|", splits on unescaped "|",
 * trims each cell, and unescapes "\|" back to "|".
 *
 * @param {string} line
 * @returns {string[]}
 */
function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) {
    trimmed = trimmed.slice(1);
  }
  if (trimmed.endsWith('|')) {
    trimmed = trimmed.slice(0, -1);
  }
  // Split on "|" that is not preceded by a backslash escape.
  const parts = trimmed.split(/(?<!\\)\|/);
  return parts.map((cell) => cell.trim().replace(/\\\|/g, '|'));
}

/**
 * Does this line look like a markdown table header/body separator row,
 * e.g. "|----|:---:|---|"?
 *
 * @param {string} line
 * @returns {boolean}
 */
function isSeparatorRow(line) {
  if (!isTableRow(line)) {
    return false;
  }
  const cells = splitTableRow(line);
  if (cells.length === 0) {
    return false;
  }
  return cells.every((cell) => /^:?-+:?$/.test(cell.trim()));
}

/**
 * Find and parse the (first) markdown table in `markdownText`.
 *
 * A table is recognized as: a line starting with "|" (the header row)
 * immediately followed by a separator line ("|---|---|..."), followed by
 * zero or more data rows, ending at the first blank line or the end of
 * the text (or the first following line that no longer looks like a
 * table row).
 *
 * Each returned row is a plain object keyed by the trimmed header cell
 * names, with all values trimmed strings. Every row also carries a
 * non-enumerable-in-spirit (but perfectly normal, just conventionally
 * named) `__line` property: the row's 1-based line number in the
 * original source text, for use in error messages.
 *
 * A data row is skipped entirely if every one of its cells is empty
 * (guards against stray trailing "|  |  |" rows).
 *
 * If no table can be found, an empty array is returned.
 *
 * @param {string} markdownText
 * @returns {Array<Record<string, string> & { __line: number }>}
 */
function parseLedger(markdownText) {
  const lines = String(markdownText).split(/\r?\n/);

  let headerIdx = -1;
  for (let i = 0; i < lines.length - 1; i++) {
    if (isTableRow(lines[i]) && isSeparatorRow(lines[i + 1])) {
      headerIdx = i;
      break;
    }
  }

  if (headerIdx === -1) {
    return [];
  }

  const headers = splitTableRow(lines[headerIdx]);

  const rows = [];
  for (let i = headerIdx + 2; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      break;
    }
    if (!isTableRow(line)) {
      break;
    }

    const cells = splitTableRow(line);
    const row = {};
    for (let col = 0; col < headers.length; col++) {
      row[headers[col]] = cells[col] !== undefined ? cells[col].trim() : '';
    }

    const allEmpty = headers.every((h) => row[h] === '');
    if (allEmpty) {
      continue;
    }

    Object.defineProperty(row, '__line', {
      value: i + 1, // 1-based line number in the source file
      enumerable: true,
      writable: false,
      configurable: true,
    });

    rows.push(row);
  }

  return rows;
}

/**
 * Split a comma-separated "cash engine" cell value (e.g. "A, C") into an
 * array of trimmed, non-empty tokens (e.g. ["A", "C"]).
 *
 * @param {string} value
 * @returns {string[]}
 */
function splitCashEngines(value) {
  if (!value) {
    return [];
  }
  return String(value)
    .split(',')
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

module.exports = {
  parseLedger,
  splitCashEngines,
  splitTableRow,
  isTableRow,
  isSeparatorRow,
};
