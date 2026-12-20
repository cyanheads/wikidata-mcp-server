/**
 * @fileoverview Wikidata entity resource — compact entity summary by QID or PID.
 * @module mcp-server/resources/definitions/entity.resource
 */

import { resource, z } from '@cyanheads/mcp-ts-core';
import { JsonRpcErrorCode } from '@cyanheads/mcp-ts-core/errors';
import { escapeMarkdownInline, markdownLink } from '@cyanheads/mcp-ts-core/utils';
import { formatStatementValue } from '@/mcp-server/tools/statement-format.js';
import { bestRank } from '@/services/wikidata/best-rank.js';
import {
  getWikidataRestService,
  isEntityNotFoundError,
  isPId,
  isQId,
  normalizeId,
  normalizeStatementValue,
  resolveLangValue,
} from '@/services/wikidata/wikidata-rest-service.js';

export const wikidataEntityResource = resource('wikidata://entity/{id}', {
  name: 'wikidata-entity',
  description:
    'Compact Markdown summary of a QID or PID with its English label and description, label language count and sample of five, enwiki sitelink, and number of properties with statements. Shows up to three instance-of (P31) values and one image (P18) at best rank per property (preferred if available, otherwise normal). For every label and the full entity data, use wikidata_get_entity.',
  mimeType: 'text/markdown',
  params: z.object({
    id: z.string().describe('Q-ID (e.g., "Q76") or P-ID (e.g., "P31") of the entity.'),
  }),

  errors: [
    {
      reason: 'invalid_id',
      code: JsonRpcErrorCode.ValidationError,
      when: 'The resource ID is not a Wikidata Q-ID or P-ID.',
      recovery: 'Supply a Q-ID or P-ID such as Q42 or P31.',
    },
    {
      reason: 'entity_not_found',
      code: JsonRpcErrorCode.NotFound,
      when: 'The Wikidata ID is unassigned or out of range.',
      recovery: 'Verify the ID with wikidata_search_entities or wikidata_get_labels.',
    },
  ],

  async handler(params, ctx) {
    const id = normalizeId(params.id);

    if (!isQId(id) && !isPId(id)) {
      throw ctx.fail(
        'invalid_id',
        `"${params.id}" is not a valid Wikidata ID. Expected Q+digits (e.g., Q76) or P+digits (e.g., P31).`,
        { id: params.id },
      );
    }

    const svc = getWikidataRestService();
    ctx.log.info('Fetching entity resource', { id });

    let entity: Awaited<ReturnType<typeof svc.fetchEntity>>;
    try {
      entity = await svc.fetchEntity(id, ctx);
    } catch (err) {
      if (isEntityNotFoundError(err)) {
        throw ctx.fail(
          'entity_not_found',
          `No Wikidata entity found for ID "${id}".`,
          { id },
          { cause: err },
        );
      }
      throw err;
    }

    const lines: string[] = [];

    // Header: ID + English label, falling back to the entity's multilingual ("mul") label —
    // items like Q76 carry only a mul label and would otherwise render as a bare QID.
    const enLabel = resolveLangValue(entity.labels, 'en');
    const multilineLabel = enLabel !== undefined && /[\r\n]/.test(enLabel);
    const headingId = escapeMarkdownInline(entity.id);
    lines.push(
      `# ${enLabel && !multilineLabel ? `${escapeMarkdownInline(enLabel)} (${headingId})` : headingId}`,
    );
    if (entity.id !== id) lines.push(`**Redirected from:** ${id}`);
    if (multilineLabel) lines.push(`**Label:** ${escapeMarkdownInline(enLabel)}`);

    // English description
    const enDesc = resolveLangValue(entity.descriptions, 'en');
    if (enDesc) lines.push(`**Description:** ${escapeMarkdownInline(enDesc)}`);

    lines.push('');

    // Type/data_type
    if (entity.type === 'property' && entity.data_type) {
      lines.push(`**Type:** Property | **Data type:** ${entity.data_type}`);
    } else {
      lines.push(`**Type:** ${entity.type}`);
    }

    // Instance of (P31)
    const instanceOf = bestRank(entity.statements?.P31 ?? [])
      .slice(0, 3)
      .map(({ value }) => normalizeStatementValue('wikibase-item', value));
    if (instanceOf.length) {
      const hint = instanceOf.some((value) => value.type === 'wikibase-item' && isQId(value.qid))
        ? ' *(resolve with wikidata_get_labels)*'
        : '';
      const values = instanceOf.map((value) => formatStatementValue(value)).join(', ');
      lines.push(`**Instance of:** ${values}${hint}`);
    }

    // Wikipedia link (enwiki sitelink)
    const enwiki = entity.sitelinks?.enwiki;
    if (enwiki?.url) {
      lines.push(`**Wikipedia:** ${markdownLink(enwiki.title, enwiki.url)}`);
    } else if (enwiki?.title) {
      lines.push(`**Wikipedia:** ${escapeMarkdownInline(enwiki.title)}`);
    }

    // Image (P18)
    const image = bestRank(entity.statements?.P18 ?? [])[0]?.value;
    if (image && (image.type !== 'value' || (typeof image.content === 'string' && image.content))) {
      const value = normalizeStatementValue('commonsMedia', image);
      lines.push(`**Image:** ${formatStatementValue(value)}`);
    }

    // Labels summary
    const labelCount = entity.labels ? Object.keys(entity.labels).length : 0;
    if (labelCount > 0) {
      lines.push('');
      lines.push(`**Labels available:** ${labelCount} languages`);
      const sample = Object.entries(entity.labels ?? {})
        .slice(0, 5)
        .map(([lang, lb]) => `${lang}: ${escapeMarkdownInline(lb)}`)
        .join(' | ');
      if (sample) lines.push(sample);
    }

    // Statement count
    const propCount = entity.statements ? Object.keys(entity.statements).length : 0;
    if (propCount > 0) {
      lines.push(`**Statements:** ${propCount} properties`);
    }

    lines.push('');
    const page = `${isPId(entity.id) ? 'Property:' : ''}${encodeURIComponent(entity.id)}`;
    lines.push(`**Wikidata URL:** https://www.wikidata.org/wiki/${page}`);

    return lines.join('\n');
  },

  list: () => ({
    resources: [
      {
        uri: 'wikidata://entity/Q76',
        name: 'Barack Obama (Q76)',
        description: 'Example: Wikidata entity for Barack Obama',
        mimeType: 'text/markdown',
      },
      {
        uri: 'wikidata://entity/Q42',
        name: 'Douglas Adams (Q42)',
        description: 'Example: Wikidata entity for Douglas Adams',
        mimeType: 'text/markdown',
      },
      {
        uri: 'wikidata://entity/P31',
        name: 'instance of (P31)',
        description: 'Example: Wikidata property "instance of"',
        mimeType: 'text/markdown',
      },
    ],
  }),
});
