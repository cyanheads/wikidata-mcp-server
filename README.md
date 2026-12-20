<div align="center">
  <h1>@cyanheads/wikidata-mcp-server</h1>
  <p><b>Search and fetch Wikidata entities, execute SPARQL queries, and resolve external identifiers via MCP. STDIO or Streamable HTTP.</b>
  <div>7 Tools • 1 Resource • 1 Skill</div>
  </p>
</div>

<div align="center">

[![Version](https://img.shields.io/badge/Version-0.4.4-blue.svg?style=flat-square)](./CHANGELOG.md) [![License](https://img.shields.io/badge/License-Apache%202.0-orange.svg?style=flat-square)](./LICENSE) [![Docker](https://img.shields.io/badge/Docker-ghcr.io-2496ED?style=flat-square&logo=docker&logoColor=white)](https://github.com/users/cyanheads/packages/container/package/wikidata-mcp-server) [![MCP SDK](https://img.shields.io/badge/MCP%20SDK-^2.5.0-green.svg?style=flat-square)](https://modelcontextprotocol.io/) [![npm](https://img.shields.io/npm/v/@cyanheads/wikidata-mcp-server?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/@cyanheads/wikidata-mcp-server) [![TypeScript](https://img.shields.io/badge/TypeScript-^7.1.2-3178C6.svg?style=flat-square)](https://www.typescriptlang.org/) [![Bun](https://img.shields.io/badge/Bun-v1.4.4%2B-blueviolet.svg?style=flat-square)](https://bun.sh/)

</div>

<div align="center">

[![Install in Claude Desktop](https://img.shields.io/badge/Install_in-Claude_Desktop-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://github.com/cyanheads/wikidata-mcp-server/releases/latest/download/wikidata-mcp-server.mcpb) [![Install in Codex](https://img.shields.io/badge/Install_in-Codex-000000?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BT3BlbkFJPC90aXRsZT48cGF0aCBmaWxsPSJ3aGl0ZSIgZD0iTTIyLjI4MTkgOS44MjExYTUuOTg0NyA1Ljk4NDcgMCAwIDAtLjUxNTctNC45MTA4IDYuMDQ2MiA2LjA0NjIgMCAwIDAtNi41MDk4LTIuOUE2LjA2NTEgNi4wNjUxIDAgMCAwIDQuOTgwNyA0LjE4MThhNS45ODQ3IDUuOTg0NyAwIDAgMC0zLjk5NzcgMi45IDYuMDQ2MiA2LjA0NjIgMCAwIDAgLjc0MjcgNy4wOTY2IDUuOTggNS45OCAwIDAgMCAuNTExIDQuOTEwNyA2LjA1MSA2LjA1MSAwIDAgMCA2LjUxNDYgMi45MDAxQTUuOTg0NyA1Ljk4NDcgMCAwIDAgMTMuMjU5OSAyNGE2LjA1NTcgNi4wNTU3IDAgMCAwIDUuNzcxOC00LjIwNTggNS45ODk0IDUuOTg5NCAwIDAgMCAzLjk5NzctMi45MDAxIDYuMDU1NyA2LjA1NTcgMCAwIDAtLjc0NzUtNy4wNzI5em0tOS4wMjIgMTIuNjA4MWE0LjQ3NTUgNC40NzU1IDAgMCAxLTIuODc2NC0xLjA0MDhsLjE0MTktLjA4MDQgNC43NzgzLTIuNzU4MmEuNzk0OC43OTQ4IDAgMCAwIC4zOTI3LS42ODEzdi02LjczNjlsMi4wMiAxLjE2ODZhLjA3MS4wNzEgMCAwIDEgLjAzOC4wNTJ2NS41ODI2YTQuNTA0IDQuNTA0IDAgMCAxLTQuNDk0NSA0LjQ5NDR6bS05LjY2MDctNC4xMjU0YTQuNDcwOCA0LjQ3MDggMCAwIDEtLjUzNDYtMy4wMTM3bC4xNDIuMDg1MiA0Ljc4MyAyLjc1ODJhLjc3MTIuNzcxMiAwIDAgMCAuNzgwNiAwbDUuODQyOC0zLjM2ODV2Mi4zMzI0YS4wODA0LjA4MDQgMCAwIDEtLjAzMzIuMDYxNUw5Ljc0IDE5Ljk1MDJhNC40OTkyIDQuNDk5MiAwIDAgMS02LjE0MDgtMS42NDY0ek0yLjM0MDggNy44OTU2YTQuNDg1IDQuNDg1IDAgMCAxIDIuMzY1NS0xLjk3MjhWMTEuNmEuNzY2NC43NjY0IDAgMCAwIC4zODc5LjY3NjVsNS44MTQ0IDMuMzU0My0yLjAyMDEgMS4xNjg1YS4wNzU3LjA3NTcgMCAwIDEtLjA3MSAwbC00LjgzMDMtMi43ODY1QTQuNTA0IDQuNTA0IDAgMCAxIDIuMzQwOCA3Ljg3MnptMTYuNTk2MyAzLjg1NThMMTMuMTAzOCA4LjM2NCAxNS4xMTkyIDcuMmEuMDc1Ny4wNzU3IDAgMCAxIC4wNzEgMGw0LjgzMDMgMi43OTEzYTQuNDk0NCA0LjQ5NDQgMCAwIDEtLjY3NjUgOC4xMDQydi01LjY3NzJhLjc5Ljc5IDAgMCAwLS40MDctLjY2N3ptMi4wMTA3LTMuMDIzMWwtLjE0Mi0uMDg1Mi00Ljc3MzUtMi43ODE4YS43NzU5Ljc3NTkgMCAwIDAtLjc4NTQgMEw5LjQwOSA5LjIyOTdWNi44OTc0YS4wNjYyLjA2NjIgMCAwIDEgLjAyODQtLjA2MTVsNC44MzAzLTIuNzg2NmE0LjQ5OTIgNC40OTkyIDAgMCAxIDYuNjgwMiA0LjY2ek04LjMwNjUgMTIuODYzbC0yLjAyLTEuMTYzOGEuMDgwNC4wODA0IDAgMCAxLS4wMzgtLjA1NjdWNi4wNzQyYTQuNDk5MiA0LjQ5OTIgMCAwIDEgNy4zNzU3LTMuNDUzN2wtLjE0Mi4wODA1TDguNzA0IDUuNDU5YS43OTQ4Ljc5NDggMCAwIDAtLjM5MjcuNjgxM3ptMS4wOTc2LTIuMzY1NGwyLjYwMi0xLjQ5OTggMi42MDY5IDEuNDk5OHYyLjk5OTRsLTIuNTk3NCAxLjQ5OTctMi42MDY3LTEuNDk5N1oiLz48L3N2Zz4%3D)](https://developers.openai.com/codex/mcp) [![Install in GitHub Copilot](https://img.shields.io/badge/Install_in-GitHub_Copilot-000000?style=for-the-badge&logo=githubcopilot&logoColor=white)](https://vscode.dev/redirect?url=vscode:mcp/install?%7B%22name%22%3A%22wikidata-mcp-server%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40cyanheads%2Fwikidata-mcp-server%22%5D%7D)

[![Framework](https://img.shields.io/badge/Built%20on-@cyanheads/mcp--ts--core-67E8F9?style=flat-square)](https://www.npmjs.com/package/@cyanheads/mcp-ts-core)

</div>

<div align="center">

**Public Hosted Server:** [https://wikidata.caseyjhand.com/mcp](https://wikidata.caseyjhand.com/mcp)

</div>

---

## Overview

Wikidata's knowledge graph. Search and fetch entities, traverse the graph with SPARQL, and resolve external identifiers like DOI, PMID, ORCID, OpenAlex, and IMDb to their Wikidata items. No API key required.

### Tools

| Tool | Description |
|:---|:---|
| `wikidata_search_entities` | Search for items or properties by text query, returning QIDs/PIDs with labels, descriptions, and match metadata |
| `wikidata_get_entity` | Fetch a full entity by QID or PID with optional field and language filtering |
| `wikidata_get_labels` | Batch-resolve up to 500 QIDs or PIDs per call to human-readable labels and descriptions |
| `wikidata_get_statements` | Fetch property claims for an entity with qualifier detail, per-property paging, a best-rank filter, and QID and PID label resolution |
| `wikidata_get_sitelinks` | Fetch Wikipedia and Wikimedia project article URLs for a Wikidata item |
| `wikidata_sparql_query` | Run a SPARQL SELECT query on the main or scholarly-article graph |
| `wikidata_resolve_external_id` | Look up a Wikidata entity by an external identifier (DOI, PubMed ID, ORCID, OpenAlex ID, etc.) |

### Resources

| Resource | Description |
|:---|:---|
| `wikidata://entity/{id}` | Compact Markdown summary with labels, English description, best-rank instance-of and image claims, Wikipedia link and property count |

All resource data is also reachable via tools.

The published [wikidata-guide](./skills/wikidata-guide/SKILL.md) covers entity disambiguation, qualified statements, external identifiers, and SPARQL. It is included in plugin installs and served over MCP as `skill://wikidata-guide/SKILL.md`.

## Capability reference

### `wikidata_search_entities` <sub>tool</sub>

- Searches labels, aliases and descriptions. Supply a nonblank `query` and use `type="item"` for people, places and works or `type="property"` for P-IDs.
- Takes a Wikidata language code (`en`, `de`, `pt-br`; case-insensitive); `limit` defaults to 10 and serves up to 500 per page
- The endpoint returns no total: page by sending each page's `nextOffset` as `offset` (0–9,999) until a page returns no results or no `nextOffset`; only the first 10,000 results are reachable
- Each hit identifies the matched label or alias and its language. When Wikidata supplies the matched text, `match.text` preserves it.

---

### `wikidata_get_entity` <sub>tool</sub>

- Q-IDs (e.g. `Q76`) fetch items and P-IDs (e.g. `P31`) fetch properties; `fields` selects `labels`, `descriptions`, `aliases`, `statements`, or `sitelinks`, and narrows the upstream fetch. Omission and `fields: []` both select all categories
- `id` may be bare, an entity URI (`http://www.wikidata.org/entity/Q76`), a Wikidata page URL (`https://www.wikidata.org/wiki/Q76` or `/wiki/Property:P31` on the same host), or `wd:Q76`, as on `wikidata_get_labels`, `wikidata_get_statements`, and `wikidata_get_sitelinks`
- A merged ID returns the canonical `id` and the requested `redirectedFrom` on the entity, statement, and sitelink tools.
- `languages` filters labels, descriptions and aliases. When a selected term is missing, `unrecognizedLanguages` identifies rejected codes even if the entity has no multilingual (`mul`) fallback. If Wikidata’s language list is unavailable, a notice says which codes went unchecked and the tool keeps any fallback.
- An entity too large to inline returns an outline of field categories with byte sizes; its `retrieval_notice` names a `fields` set that fits and points oversized statements or sitelinks to the tool that can narrow them

---

### `wikidata_get_labels` <sub>tool</sub>

- Up to 500 distinct IDs per call via the MediaWiki `wbgetentities` API (batched 50 at a time), with up to 50 language codes per request; `ids` takes up to 10,000 entries, and distinct IDs past the first 500 come back in `deferredIds` to send in a follow-up call
- IDs may be bare (`Q76`), entity URIs (`http://www.wikidata.org/entity/Q76`), Wikidata page URLs, or `wd:Q76`
- Reports a `found` count and `notFound` IDs for partial results; malformed entries come back in `invalid` and fail the call (`invalid_ids`) only when no valid ID remains
- `entities` stays keyed by the requested IDs. When an ID redirects, `redirects` maps it to the target. Requesting both `Q13154182` and `Q294` returns both entries, `found: 2` and `redirects: { "Q13154182": "Q294" }`.
- `unrecognizedLanguages` names requested codes that Wikidata rejected. Recognized languages still return their labels and descriptions.
- Text groups terms by ID and lists requested languages first, in order. Wikidata can return fallback text under a requested language code. A description without a label appears as `no label — <description>`.

---

### `wikidata_get_statements` <sub>tool</sub>

- `properties` limits the fetch to specific P-IDs (omit for all); item QIDs and quantity units in values, qualifiers, and references are resolved to labels unless `resolve_labels=false`, and every P-ID the statements name is labelled in `propertyLabels`
- `identifiers="only"` selects external-ID properties and `"exclude"` selects the other properties. The default `"include"` keeps both. The filter applies before rank, totals, paging and labels.
- `rank="best"` keeps each property's preferred statements, or its normal ones when none is preferred, and never deprecated ones: the statements SPARQL's truthy `wdt:` reads (default `"all"`)
- Each property returns up to `limit` statements (default 10, at most 500) from `offset`, in upstream order; `propertyTotals` counts every statement a property holds, and `nextOffset`, present while any property holds more, continues every property at once
- Requested properties with no statements have a zero in `propertyTotals` and are named in the notice. A claim with an unknown value (`somevalue`) or an explicitly absent value (`novalue`) still counts.
- Dates carry their calendar model and coordinates their globe when Wikidata supplies them. References stay grouped by source.
- A page of several properties too large to inline returns an outline of P-IDs with byte sizes, largest first (as of 2026-11-15, unfiltered Q30 carries 475 properties across 1,766 statements); re-call with the same `limit`, `offset`, `rank`, and `identifiers` plus `properties` whose sizes sum to 24,000 or less, as the `retrieval_notice` suggests. A single property is never outlined: it returns its window

---

### `wikidata_get_sitelinks` <sub>tool</sub>

- Maps site codes such as `enwiki` to article titles and available URLs. Omit `sites` or send `[]` for all sites. A blank entry fails the request even when other codes are valid.
- `wikis_only=true` keeps Wikipedia language editions, including Simple English. It excludes Abstract Wikipedia and sister projects such as Commons and Wikispecies. `notFound` lists requested site codes the item lacks before the edition filter runs.
- Q-IDs only; P-IDs are not supported

---

### `wikidata_sparql_query` <sub>tool</sub>

- Runs SELECT queries against the Wikidata Query Service (Blazegraph); ASK, CONSTRUCT, DESCRIBE, updates, and plain search text are rejected before the request is sent
- The server adds missing standard prefixes (`wd:`, `wdt:`, `p:`, `ps:`, `pq:`, `wikibase:`, `bd:`, `rdfs:`, `schema:`). Declarations can share a line. It adds `SERVICE wikibase:label` for label, description or alias variables such as `?paperLabel` unless the query supplies its own label service. `language` accepts one code or a fallback list like `fr,en`.
- Use `graph: "scholarly"` for article queries and aggregations. Labels resolve on the selected graph. If an author or journal comes back as an ID, pass it to `wikidata_get_labels`.
- On the default `main` graph, join articles with `SERVICE wdsubgraph:scholarly_articles { … }`. The Query Service predeclares `wdsubgraph:`. The [SPARQL examples](./skills/wikidata-guide/references/sparql-patterns.md#scholarly-articles) show both routes and how to label articles inside a join.
- Results are SPARQL 1.1 JSON bindings, at most 4,000 rows per call; a larger result returns its first 4,000 with `truncated`, `shown`, `cap`, and a notice to narrow the `WHERE` clause or aggregate, or, for a result not much larger, to page with `ORDER BY` plus `LIMIT`/`OFFSET` (`totalCount` appears only when the whole result was read). A result body past 8 MiB fails as `result_too_large`
- Client `timeout` is 1–55s (server hard limit 60s); the Query Service allows each client (user agent and IP) 60 seconds of query processing time per 60 seconds and each IP at most 5 parallel queries

---

### `wikidata_resolve_external_id` <sub>tool</sub>

- Resolves DOI, PMID, ORCID, OpenAlex and IMDb IDs, PMC article URLs and `PMC`-prefixed IDs (P932), ROR URLs and mixed-case IDs (P6782), grouped ISNIs, `ISNI` labels and ISNI URLs (P213), and arXiv labels, abstract, PDF and HTML URLs (P818), including `www.arxiv.org`.
- Supply a nonblank identifier after any resolver prefix. For DOI URLs, the resolver tries the literal suffix after the host first, then a percent-decoded spelling. `value` echoes the first form searched.
- For a versioned arXiv ID such as `math/0312314v1`, `value` keeps the version. A claim for that version takes priority over any claim for the base ID, regardless of rank. A legacy ID such as `math.RT/0309136v1` also matches the spelling without the subject class.
- ISBN-13 (P212) and ISBN-10 (P957) keep the supplied spelling first. A valid ISBN can also match its hyphenated or compact spelling within the same scheme.
- The property must have data type `external-id`; item-valued or media properties (e.g. `P31`, `P18`) are rejected
- Searches the main graph and the scholarly-article graph (where scholarly articles and their DOIs and PMIDs live) in parallel; a graph that does not answer is named in `unavailableGraphs`, and the result covers the other
- Within the first matching form, best-rank claims take priority, followed by other non-deprecated claims, then deprecated ones. `match.rank` reports the statement’s rank (`deprecated` usually means a retired or mistaken ID).
- Returns `match=null` when not found (the Query Service lags the live wiki, so null is not proof of absence) and `multipleMatches` (at most 5) when more than one entity claims the same ID; labels prefer the requested `language`. If a displayed claimant lacks that label, the tool checks the language code. It names rejected codes in `unrecognizedLanguages` and suppresses `mul` for them. If the check fails, a notice accompanies the result and any fallback is retained.

---

### `wikidata://entity/{id}` <sub>resource</sub>

- Compact Markdown summary with English label and description, the number of label languages and a sample of five, English Wikipedia link and number of properties with statements.
- Shows up to three instance-of claims (`P31`) and one image (`P18`). Each property uses preferred statements if present, otherwise normal ones. Deprecated statements are excluded. `unknown value` and `no value` distinguish an unspecified value from an explicit absence.
- Returned as `text/markdown`; for full entity data, use `wikidata_get_entity`
- Use a Q-ID or P-ID. `resources/read` returns `error.data.reason` of `invalid_id` for malformed IDs or `entity_not_found` for unassigned or out-of-range IDs. `error.data.recovery.hint` gives the next step.

## Features

Built on [`@cyanheads/mcp-ts-core`](https://github.com/cyanheads/mcp-ts-core): stdio and Streamable HTTP transports, pluggable auth (`none` / `jwt` / `oauth`), swappable storage (`in-memory`, `filesystem`, `Supabase`, `Cloudflare KV/R2/D1`), structured logging with optional OpenTelemetry tracing.

Wikidata-specific:

- Wikidata REST API v1 for entity and statement fetches — no SPARQL overhead for lookup operations
- MediaWiki `wbgetentities` API for efficient batch label resolution
- Wikidata Query Service (Blazegraph) for SPARQL with auto-injected prefix headers and label SERVICE
- A count input above its per-call cap is served at the cap with a notice; `WIKIDATA_CLAMP_LIMITS=false` rejects it instead
- Configurable `User-Agent` per Wikimedia policy (`WIKIDATA_USER_AGENT`)
- Separate timeout configuration for REST and SPARQL endpoints (`WIKIDATA_REST_TIMEOUT_MS`, `WIKIDATA_SPARQL_TIMEOUT_MS`)

Agent-friendly output:

- All tools echo relevant input parameters in the response for traceability
- `wikidata_get_labels` designed to follow SPARQL result sets — run the query, then humanize in one call
- `wikidata_resolve_external_id` returns `multipleMatches` instead of a false null when a Wikidata data-integrity issue puts duplicate claims on one external ID
- Oversized entities and statement sets return a `kind: "outline"` payload — field/property sizes plus a `retrieval_notice` naming the exact re-call — instead of a truncated or oversized response

## Getting started

Connect to the hosted instance, no install:

```sh
claude mcp add --transport http wikidata-mcp-server https://wikidata.caseyjhand.com/mcp
```

Or run it locally:

```sh
claude mcp add wikidata-mcp-server -- npx -y @cyanheads/wikidata-mcp-server
```

For other clients, add this to the MCP config file:

```json
{
  "mcpServers": {
    "wikidata-mcp-server": {
      "command": "npx",
      "args": ["-y", "@cyanheads/wikidata-mcp-server"]
    }
  }
}
```

For Docker or a source build, see [Running the server](#running-the-server).

## Configuration

All configuration is validated at startup via Zod schemas. Key environment variables:

| Variable | Description | Default |
|:---|:---|:---|
| `MCP_TRANSPORT_TYPE` | Transport: `stdio` or `http` | `stdio` |
| `MCP_HTTP_PORT` | HTTP server port | `3010` |
| `MCP_HTTP_ENDPOINT_PATH` | HTTP endpoint path where the MCP server is mounted | `/mcp` |
| `MCP_PUBLIC_URL` | Public origin override for TLS-terminating reverse-proxy deployments | none |
| `MCP_AUTH_MODE` | Authentication: `none`, `jwt`, or `oauth` | `none` |
| `MCP_SESSION_MODE` | HTTP session mode: `stateful`, `stateless`, or `auto` | `stateless` |
| `MCP_LOG_LEVEL` | Log level (`debug`, `info`, `notice`, `warning`, `error`) | `info` |
| `MCP_GC_PRESSURE_INTERVAL_MS` | Opt-in forced-GC interval in ms (Bun only) | `0` (disabled) |
| `LOGS_DIR` | Directory for log files (Node.js only) | `<project-root>/logs` |
| `STORAGE_PROVIDER_TYPE` | Storage backend: `in-memory`, `filesystem`, `supabase`, `cloudflare-kv/r2/d1` | `in-memory` |
| `WIKIDATA_USER_AGENT` | User-Agent string for Wikimedia requests (policy requires a descriptive value) | `wikidata-mcp-server/0.1 (https://github.com/cyanheads/wikidata-mcp-server)` |
| `WIKIDATA_SPARQL_TIMEOUT_MS` | Max wait for a SPARQL response in ms, retries included; caps every call's `timeout` (at most 55000) | `55000` |
| `WIKIDATA_REST_TIMEOUT_MS` | Max wait for REST API responses in ms | `10000` |
| `WIKIDATA_CLAMP_LIMITS` | Serve a count above its per-call cap at the cap, with a notice; `false` rejects it instead | `true` |
| `OTEL_ENABLED` | Enable OpenTelemetry | `false` |
| `MCP_USAGE_REPORTING` | Opt in to a daily summary of tool-call counts, failure types, and latency. Respects `DO_NOT_TRACK`. See [Usage reports](#usage-reports). | unset (off) |

See [`.env.example`](./.env.example) for the full list of optional overrides.

### Usage reports

Usage reports are **off by default**. To opt in, set `MCP_USAGE_REPORTING=true`. Any value of `DO_NOT_TRACK` other than `0`, `false`, `no`, or `off` keeps reports off.

When enabled, the server sends a summary to `https://telemetry.cyanheads.com/v1/reports` once a day and at shutdown. It includes tool-call counts, failure types, latency, the server and runtime versions, OS, and CPU architecture. Reports identify the install only by a keyed hash of a random ID and never include argument values, results, error messages, environment values, or hostnames. Set `MCP_USAGE_REPORTING_ENDPOINT` to use your own receiver. [Full report format](https://github.com/cyanheads/mcp-ts-core/blob/main/framework-skills/api-telemetry/SKILL.md#usage-reports).

## Running the server

### Local development

Requires [Bun v1.4.4](https://bun.sh/) or higher (or Node.js ≥24.0.0).

```sh
git clone https://github.com/cyanheads/wikidata-mcp-server.git
cd wikidata-mcp-server
bun install
cp .env.example .env
```

- **Build and run the production version**:

  ```sh
  # One-time build
  bun run rebuild

  # Run the built server
  bun run start:http
  # or
  bun run start:stdio
  ```

- **Run checks and tests**:
  ```sh
  bun run devcheck  # Lints, formats, type-checks, and more
  bun run test      # Runs the test suite
  ```

### Docker

```sh
docker run --rm -p 3010:3010 ghcr.io/cyanheads/wikidata-mcp-server:latest
```

The image defaults to HTTP transport, stateless session mode, and logs to `/var/log/wikidata-mcp-server`. For stdio client configuration, use `"command": "docker"` with `"args": ["run", "-i", "--rm", "-e", "MCP_TRANSPORT_TYPE=stdio", "ghcr.io/cyanheads/wikidata-mcp-server:latest"]`. Build locally with `docker build -t wikidata-mcp-server .`; OpenTelemetry peers are installed by default (`--build-arg OTEL_ENABLED=false` omits them).

## Project structure

| Directory | Purpose |
|:---|:---|
| `src/index.ts` | `createApp()` entry point — registers tools and resources, inits services. |
| `src/mcp-server/tools` | Tool definitions (`*.tool.ts`). Seven tools for entity lookup, statements, sitelinks, SPARQL, and external ID resolution. |
| `src/mcp-server/resources` | Resource definitions. Entity summary resource. |
| `src/services/wikidata` | Wikidata service layer — REST API client, SPARQL client, statement normalization, types. |
| `src/config` | Server-specific environment variable parsing and validation with Zod. |
| `tests/` | Unit and integration tests, mirroring the `src/` structure. |
| `skills/wikidata-guide/` | Published guide for entity resolution, statements, and SPARQL workflows. |

## Development guide

See [`CLAUDE.md`](./CLAUDE.md) for development guidelines and architectural rules. The short version:

- Handlers translate known failures with `ctx.fail()` and let the framework render errors
- Use `ctx.log` for logging, `ctx.state` for storage
- Register new tools and resources in the `createApp()` arrays
- Wrap external API calls: validate raw → normalize to domain type → return output schema; never fabricate missing fields

## Contributing

Issues are welcome. Run checks and tests before submitting:

```sh
bun run devcheck
bun run test
```

## License

Apache-2.0 — see [LICENSE](./LICENSE) for details.
