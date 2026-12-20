/**
 * @fileoverview Ordered lookup forms for Wikidata external identifiers.
 * @module mcp-server/tools/normalize-external-id
 */

import { parse as parseIsbn } from 'isbn3';

/**
 * The resolver prefix each property's identifiers are commonly presented behind — a resolver URL
 * (`https://`, `http://`, or no scheme ahead of the host) or a scheme label like `doi:` — none of
 * which is part of the value Wikidata stores. Each pattern is `^`-anchored, case-insensitive, and
 * matches the prefix alone, so it never reads past it into the identifier. A trailing slash is the
 * property's own step: PubMed and ORCID drop it, and a DOI keeps it, since a DOI suffix can end in
 * one.
 */
const RESOLVER_PREFIXES: Record<string, RegExp> = {
  P356: /^(?:(?:https?:\/\/)?(?:dx\.|www\.)?doi\.org\/|doi:)/i,
  P698: /^(?:(?:https?:\/\/)?(?:pubmed\.ncbi\.nlm\.nih\.gov|www\.ncbi\.nlm\.nih\.gov\/pubmed)\/|pmid[:\s]*)/i,
  P496: /^(?:(?:https?:\/\/)?(?:www\.)?orcid\.org\/|orcid:)/i,
  /** Only strip a collection path when it agrees with the ID, including legacy venue IDs. */
  P10283:
    /^(?:https?:\/\/)?(?:(?:api|explore)\.)?openalex\.org\/(?:(?:authors|people)\/(?=a)|awards\/(?=g)|concepts\/(?=c)|institutions\/(?=i)|(?:venues|sources|journals)\/(?=[vs])|works\/(?=w)|publishers\/(?=p)|funders\/(?=f)|topics\/(?=t))?/i,
  /** IMDb's page path for each kind of ID; whatever follows the ID in a URL is page path too. */
  P345: /^(?:https?:\/\/)?(?:www\.|m\.)?imdb\.com\/(?:title|name|company|event)\//i,
  P932: /^(?:(?:https?:\/\/)?(?:pmc\.ncbi\.nlm\.nih\.gov|(?:www\.)?ncbi\.nlm\.nih\.gov\/pmc|europepmc\.org)\/articles\/)?pmc/i,
  P6782: /^(?:https?:\/\/)?ror\.org\//i,
  P213: /^(?:isni[:\s]|(?:https?:\/\/)?(?:(?:www\.)?isni\.org|isni-url\.oclc\.nl)\/isni\/)/i,
  P818: /^(?:arxiv:|(?:https?:\/\/)?(?:www\.)?arxiv\.org\/(?:abs|pdf|html)\/)/i,
};

/** Modern and legacy arXiv identifiers, including a version when given. */
const ARXIV_ID = /^(?:\d{4}\.\d{4,5}|([a-zA-Z-]+)(\.[A-Z]{2})?\/\d{7})(?:[vV]([1-9]\d*))?$/;

/** An optional legacy subject class may be absent on Wikidata. Keep version priority across spellings. */
function arxivForms(id: string, given: string): string[] {
  const match = ARXIV_ID.exec(id);
  if (!match) return [given];
  const [, archive, subject, version] = match;
  const base = version ? id.slice(0, -version.length - 1) : id;
  const canonical = archive ? base.replace(archive, archive.toLowerCase()) : base;
  const bases = subject ? [canonical, canonical.replace(subject, '')] : [canonical];
  return version ? [...bases.map((value) => `${value}v${version}`), ...bases] : bases;
}

/** A percent escape can itself be part of the stored DOI, even when it decodes successfully. */
function doiForms(bare: string, fromUrl: boolean): string[] {
  const literal = bare.toUpperCase();
  if (!fromUrl || !bare.includes('%')) return [literal];
  try {
    const decoded = decodeURIComponent(bare).toUpperCase();
    return decoded === literal ? [literal] : [literal, decoded];
  } catch (error) {
    // A malformed escape still leaves a valid literal lookup.
    if (!(error instanceof URIError)) throw error;
    return [literal];
  }
}

/** Compact or four groups with a consistent separator. */
const ISNI = /^\d{4}([ -]?)\d{4}\1\d{4}\1\d{3}[\dX]$/i;

/**
 * An IMDb ID as P345 stores it, read case-insensitively: a two-letter prefix and digits, or one of
 * the two compound forms P345's format admits — a title's character page, and an event's ceremony
 * by year, which IMDb URLs number within the year (`/1`, `/2`). The ceremony number is captured.
 */
const IMDB_ID = /^(?:tt\d+\/characters\/nm\d+|ev\d+\/\d{4}(\/[12])?|[a-z]{2}\d+)/i;

/** The value without one trailing slash. */
const dropTrailingSlash = (value: string): string =>
  value.endsWith('/') ? value.slice(0, -1) : value;

/**
 * An ORCID iD in its stored `0000-0000-0000-000X` form: hyphens and spaces regrouped, and the
 * check character `x` written `X`, the only case stored. A value that is not 16 characters once
 * regrouped is left as given.
 */
function normalizeOrcid(value: string): string {
  const compact = value.replace(/[-\s]/g, '');
  if (compact.length !== 16) return value;
  return `${compact.slice(0, 4)}-${compact.slice(4, 8)}-${compact.slice(8, 12)}-${compact.slice(12, 15)}${compact.slice(15).toUpperCase()}`;
}

/**
 * The forms an IMDb ID is looked up in, or undefined when `path` holds none. IMDb IDs are stored
 * lowercase, so the ID is lowercased. From a URL (`fromUrl`), the ID ends where its pattern does
 * and the page path after it is dropped; a bare value must be an ID and nothing else.
 *
 * A ceremony numbered within its year is stored with the number only for a year that held two;
 * other years are stored as `ev…/<year>`. So a numbered ceremony is tried as given, then without
 * the number.
 */
function imdbIdForms(path: string, fromUrl: boolean): string[] | undefined {
  const match = IMDB_ID.exec(path);
  if (match === null || (!fromUrl && match[0].length !== path.length)) return;
  const id = match[0].toLowerCase();
  return match[1] === undefined ? [id] : [id, id.slice(0, -match[1].length)];
}

/**
 * An OpenAlex ID's forms. P10283 stores the entity letter in either case (`A5035517966`,
 * `a5041957172`), and each ID resolves only in the case it is stored in, so the value is tried as
 * given and then with its leading letter's case flipped.
 */
function openAlexForms(value: string, given: string): string[] {
  if (!/^[a-z]\d+$/i.test(value)) return [given];
  const upper = value.toUpperCase();
  return [value, upper === value ? value.toLowerCase() : upper];
}

/** Same-scheme ISBN variants, with the trimmed input first to preserve existing exact matches. */
function isbnForms(given: string, scheme: '10' | '13'): string[] {
  const label = /^ISBN(?:-(10|13))?(?:\s*:\s*|\s+)/i.exec(given);
  const declaredScheme = label?.[1];
  if (declaredScheme && declaredScheme !== scheme) return [given];

  const compact = given.slice(label?.[0].length ?? 0).replace(/[-\s]/g, '');
  const isbn = (scheme === '13' ? /^\d{13}$/ : /^\d{9}[\dXx]$/).test(compact)
    ? parseIsbn(compact)
    : null;
  if (!isbn) return [given];
  if (scheme === '13') return [...new Set([given, isbn.isbn13h, isbn.isbn13])];
  if (isbn.isbn10h && isbn.isbn10) return [...new Set([given, isbn.isbn10h, isbn.isbn10])];
  return [given];
}

/**
 * The forms of `value` to look up for `property`, in the order they are tried: the first is the
 * value searched, and a later one matters only when no claimant holds an earlier one.
 *
 * The value is trimmed, a known resolver prefix stripped, and the remainder trimmed again — the
 * first trim because the prefixes are `^`-anchored, the second for the space a label prefix like
 * `doi: ` leaves. The strip runs ahead of each property's own step: ORCID's regrouping is gated on
 * a length a URL-prefixed value never has. Every property is trimmed, not only those whose step
 * happens to discard whitespace, so a padded DOI or IMDb ID never reaches the query intact.
 */
export function normalizeExternalId(property: string, value: string): string[] {
  const given = value.trim();
  const prefix = RESOLVER_PREFIXES[property]?.exec(given)?.[0];
  const bare = prefix ? given.slice(prefix.length).trim() : given;
  switch (property) {
    case 'P356':
      return doiForms(bare, prefix?.endsWith('/') === true);
    case 'P698':
      return [dropTrailingSlash(bare)];
    case 'P496':
      return [normalizeOrcid(dropTrailingSlash(bare))];
    case 'P10283':
      return openAlexForms(dropTrailingSlash(bare), given);
    case 'P345':
      // A value that holds no IMDb ID — a URL to another page included — is sent as given.
      return imdbIdForms(bare, bare !== given) ?? [given];
    case 'P932': {
      const id = dropTrailingSlash(bare);
      return [/^[1-9]\d+$/.test(id) ? id : given];
    }
    case 'P6782': {
      const id = dropTrailingSlash(bare);
      return [/^[a-z0-9]{9}$/i.test(id) ? id.toLowerCase() : given];
    }
    case 'P213': {
      const id = dropTrailingSlash(bare);
      return [ISNI.test(id) ? id.replace(/[ -]/g, '').toUpperCase() : given];
    }
    case 'P818': {
      const path = dropTrailingSlash(bare);
      const id = prefix?.toLowerCase().endsWith('/pdf/') ? path.replace(/\.pdf$/i, '') : path;
      return arxivForms(id, given);
    }
    case 'P212':
      return isbnForms(given, '13');
    case 'P957':
      return isbnForms(given, '10');
    default:
      return [given];
  }
}
