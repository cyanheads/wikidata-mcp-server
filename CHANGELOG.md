# Changelog

All notable changes to this project. Each entry links to its full per-version file in [changelog/](changelog/).

## [0.4.4](changelog/0.4.x/0.4.4.md) — 2026-12-20

SPARQL queries can target the scholarly graph directly, and external ID lookups recognize more arXiv, ISNI and DOI forms.

## [0.4.3](changelog/0.4.x/0.4.3.md) — 2026-12-13

External ID lookups recognize more resolver URLs, and batch labels show where merged Wikidata IDs redirect.

## [0.4.2](changelog/0.4.x/0.4.2.md) — 2026-12-03

Filter Wikidata statements by property type, resolve ISBN variants, and use Wikidata page URLs as tool inputs.

## [0.4.1](changelog/0.4.x/0.4.1.md) — 2026-11-21

Preserve Wikidata statement context and resolve merged IDs.

## [0.4.0](changelog/0.4.x/0.4.0.md) — 2026-11-15 · ⚠️ Breaking · 🛡️ Security

Bound wikidata_sparql_query results at 4,000 rows, find scholarly articles by DOI and PMID, and page statements per property with a best-rank filter and labelled P-IDs.

## [0.3.0](changelog/0.3.x/0.3.0.md) — 2026-10-28

Publish a Wikidata research skill for entity disambiguation, claim evidence, and SPARQL, with framework 0.13.18 and updated plugin and bundle packaging.

## [0.2.1](changelog/0.2.x/0.2.1.md) — 2026-10-25

Preserve Wikidata text in Markdown output while keeping HTTP links clickable.

## [0.2.0](changelog/0.2.x/0.2.0.md) — 2026-10-13 · ⚠️ Breaking

wikidata_get_statements groups references by source, resolves unit and nested labels, and types more values; wikidata_sparql_query accepts only SELECT and caps responses at 64,000 bytes; language inputs are validated; content[] now carries the full structuredContent data

## [0.1.20](changelog/0.1.x/0.1.20.md) — 2026-10-08

Singular id and language inputs on wikidata_get_labels and wikidata_get_entity, and mcp-ts-core 0.13.14 adoption: error results carry a request ID, and a numeric string for limit or a lone string for an array such as properties is repaired before validation

## [0.1.19](changelog/0.1.x/0.1.19.md) — 2026-09-20

mcp-ts-core 0.13.6 adoption: argument rejections classify as InvalidParams with a synthesized recovery hint, a mid-call disconnect classifies as RequestCancelled, and the server declares stateless HTTP sessions explicitly

## [0.1.18](changelog/0.1.x/0.1.18.md) — 2026-08-22

MCP 2026-07-28 and SDK v2 adoption, explicit stateless HTTP sessions, and content parity for multilingual labels and statement references

## [0.1.17](changelog/0.1.x/0.1.17.md) — 2026-07-14

wikidata_get_entity/wikidata_get_statements return an outline instead of an oversized payload; SPARQL label injection fixed for a trailing VALUES clause; wikidata_get_entity narrows its REST fetch via _fields

## [0.1.16](changelog/0.1.x/0.1.16.md) — 2026-07-14

wikidata_resolve_external_id rejects non-external-id properties before lookup; resolver URL prefixes and surrounding whitespace stripped/trimmed from property, value, and every id/ids parameter

## [0.1.15](changelog/0.1.x/0.1.15.md) — 2026-07-14

Out-of-range entity IDs return entity_not_found instead of leaking raw REST errors; a bad batch member no longer zeroes wikidata_get_labels; mul label fallback across the REST path; format() discloses truncated language samples; mcp-ts-core ^0.10.9 → ^0.10.14

## [0.1.14](changelog/0.1.x/0.1.14.md) — 2026-06-20

Sync @cyanheads/mcp-ts-core ^0.10.9 maintenance tooling: check-dependency-specifiers devcheck step, plugin-manifest packaging guard, re-synced framework skills

## [0.1.13](changelog/0.1.x/0.1.13.md) — 2026-06-15

Add server-level instructions to createApp(); unscope agent-facing plugin identity keys to wikidata-mcp-server (install args stay @cyanheads/wikidata-mcp-server)

## [0.1.12](changelog/0.1.x/0.1.12.md) — 2026-06-12

Adopt @cyanheads/mcp-ts-core ^0.10.6: server identity name/title, ctx.enrich.truncated() on wikidata_search_entities, Docker HEALTHCHECK + image.version, post-pack .mcpb cleaner

## [0.1.11](changelog/0.1.x/0.1.11.md) — 2026-06-04

Fix entity_not_found contract never firing (err.data.statusCode → err.data.status); fix wikidata_sparql_query truncated field always false — now inferred from 10,000-row server cap

## [0.1.10](changelog/0.1.x/0.1.10.md) — 2026-06-02

mcp-ts-core ^0.9.16 → ^0.9.21: per-request log context fix, secret-stripping in fetchWithTimeout, withRetry fail-fast on non-retryable errors; release:github script; skills sync (api-mirror, orchestrations, 8 updated)

## [0.1.9](changelog/0.1.x/0.1.9.md) — 2026-05-30

enrichment adoption: wikidata_search_entities and wikidata_sparql_query surface query echoes, result totals, and empty-result guidance via ctx.enrich; mcp-ts-core ^0.9.13 → ^0.9.16

## [0.1.8](changelog/0.1.x/0.1.8.md) — 2026-05-28

mcp-ts-core ^0.9.9 → ^0.9.13: 413 body cap, HTTP session-init gate, quieter error logs, GET /mcp keywords

## [0.1.7](changelog/0.1.x/0.1.7.md) — 2026-05-24

Bug fix: external-id/url statement types preserved in StatementValue union; code simplification; error codes corrected to ValidationError; mcp-ts-core ^0.9.7 → ^0.9.9

## [0.1.6](changelog/0.1.x/0.1.6.md) — 2026-05-24

Three field-test bug fixes: SPARQL label SERVICE injection with LIMIT, empty search descriptions, 400 from out-of-range IDs

## [0.1.5](changelog/0.1.x/0.1.5.md) — 2026-05-23

Hosted server endpoint — remotes block in server.json, public URL in README

## [0.1.4](changelog/0.1.x/0.1.4.md) — 2026-05-23

Metadata alignment to pubmed gold standard — scripts, descriptions, Dockerfile labels, README badges

## [0.1.3](changelog/0.1.x/0.1.3.md) — 2026-05-23

Sync tagline across all surfaces — adds 'and' before 'resolve external identifiers'

## [0.1.2](changelog/0.1.x/0.1.2.md) — 2026-05-24

Label type fixes, statusCode error path, resource output shape — correct the REST API type layer and not_found detection

## [0.1.1](changelog/0.1.x/0.1.1.md) — 2026-05-23

First real release — Wikidata knowledge graph MCP server with 7 tools for entity search/fetch, SPARQL queries, batch label resolution, and external ID lookup (DOI, PMID, ORCID, OpenAlex, IMDb)

## [0.1.0](changelog/0.1.x/0.1.0.md) — 2026-05-23

Initial release — 7 tools covering entity search, fetch, statements, labels, sitelinks, SPARQL, and external ID resolution
