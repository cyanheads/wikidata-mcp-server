/**
 * @fileoverview SPARQL prologue scan shared by SELECT validation and prefix injection.
 * @module services/wikidata/sparql-prologue
 */

const isSpace = (char: string | undefined): boolean => char !== undefined && char.trim() === '';

/** Index of the first character past whitespace (a byte-order mark included) and `#` comments. */
export function skipSpaceAndComments(query: string, from: number): number {
  let i = from;
  while (i < query.length) {
    if (query[i] === '#') {
      while (i < query.length && query[i] !== '\n' && query[i] !== '\r') i++;
    } else if (isSpace(query[i])) {
      i++;
    } else {
      break;
    }
  }
  return i;
}

/** The run of ASCII letters starting at `from` — a keyword, if one starts there. */
function wordAt(query: string, from: number): string {
  let end = from;
  while (/[A-Za-z]/.test(query.charAt(end))) end++;
  return query.slice(from, end);
}

/** Most characters of the leading token a `not_select_query` rejection quotes back. */
const FORM_QUOTE_LIMIT = 30;

/**
 * The query form after the prologue: the first keyword past whitespace, `#` comments, and
 * `BASE`/`PREFIX` declarations, read case-insensitively. Each declaration's IRI is consumed whole,
 * so a `#` inside one is not a comment. Returns `''` when nothing follows the prologue, the first
 * token (at most FORM_QUOTE_LIMIT characters) when no keyword starts there, and `undefined` when
 * a declaration is malformed — a syntax error for the upstream parser to locate, not another
 * query form.
 *
 * When supplied, declared maps case-sensitive prefix names to their IRI text.
 * A hand scan rather than a schema pattern: JSON Schema `pattern` has no case-insensitive flag,
 * so validating clients would reject a lowercase `select`. Each step only moves forward, so the
 * scan is linear in the query length.
 */
export function scanPrologue(query: string, declared?: Map<string, string>): string | undefined {
  let i = 0;
  for (;;) {
    i = skipSpaceAndComments(query, i);
    const word = wordAt(query, i);
    const keyword = word.toUpperCase();
    if (keyword !== 'PREFIX' && keyword !== 'BASE') {
      if (word) return word.slice(0, FORM_QUOTE_LIMIT);
      let end = i;
      while (end < query.length && end - i < FORM_QUOTE_LIMIT && !isSpace(query[end])) end++;
      return query.slice(i, end);
    }
    i = skipSpaceAndComments(query, i + word.length);
    let name: string | undefined;
    if (keyword === 'PREFIX') {
      const start = i;
      while (i < query.length && query[i] !== ':' && query[i] !== '<' && !isSpace(query[i])) i++;
      if (query[i] !== ':') return;
      name = query.slice(start, i);
      i = skipSpaceAndComments(query, i + 1);
    }
    if (query[i] !== '<') return;
    const close = query.indexOf('>', i);
    if (close === -1) return;
    if (name !== undefined) declared?.set(name, query.slice(i + 1, close));
    i = close + 1;
  }
}
