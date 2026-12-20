/**
 * @fileoverview Tests for the wikidata://entity/{id} resource.
 * @module tests/resources/entity.resource.test
 */

import { JsonRpcErrorCode, McpError } from '@cyanheads/mcp-ts-core/errors';
import { createMockContext } from '@cyanheads/mcp-ts-core/testing';
import MarkdownIt from 'markdown-it';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { wikidataEntityResource } from '@/mcp-server/resources/definitions/entity.resource.js';

const mockFetchEntity = vi.fn();

const resourceContext = (id: string) =>
  createMockContext({
    uri: new URL(`wikidata://entity/${id}`),
    errors: wikidataEntityResource.errors,
  });

/**
 * Stub only the service accessor — the module's pure helpers (isEntityNotFoundError,
 * resolveLangValue, isQId, normalizeId) stay real so this exercises the production
 * not-found predicate and mul-fallback.
 */
vi.mock('@/services/wikidata/wikidata-rest-service.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/wikidata/wikidata-rest-service.js')>()),
  getWikidataRestService: () => ({ fetchEntity: mockFetchEntity }),
}));

/** Mirrors what fetchWithTimeout rejects with on a non-2xx: an McpError carrying data.status. */
const httpError = (status: number) =>
  new McpError(
    status === 404 ? JsonRpcErrorCode.NotFound : JsonRpcErrorCode.InvalidParams,
    `Fetch failed for https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q76. Status: ${status}`,
    { status, responseBody: '{"code":"invalid-path-parameter"}' },
  );

const mockItemEntity = {
  id: 'Q76',
  type: 'item' as const,
  labels: {
    en: 'Barack Obama',
    de: 'Barack Obama',
    fr: 'Barack Obama',
    es: 'Barack Obama',
    ja: 'バラク・オバマ',
    zh: '奥巴马',
  },
  descriptions: { en: '44th U.S. President' },
  aliases: { en: ['Obama'] },
  statements: {
    P31: [{ rank: 'normal', value: { type: 'value', content: { id: 'Q5' } } }],
    P18: [{ rank: 'normal', value: { type: 'value', content: 'Obama_official_portrait.jpg' } }],
  },
  sitelinks: {
    enwiki: { title: 'Barack Obama', url: 'https://en.wikipedia.org/wiki/Barack_Obama' },
  },
};

const mockPropertyEntity = {
  id: 'P31',
  type: 'property' as const,
  data_type: 'wikibase-item',
  labels: { en: 'instance of' },
  descriptions: { en: 'that class of which this subject is a particular example and member' },
};

describe('wikidataEntityResource', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('#60 identifies the canonical entity when the resource ID redirects', async () => {
    mockFetchEntity.mockResolvedValue({ id: 'Q296', type: 'item', labels: { en: 'Claude Monet' } });
    const result = String(
      await wikidataEntityResource.handler({ id: 'Q20793034' }, resourceContext('Q20793034')),
    );

    expect(result).toContain('# Claude Monet (Q296)');
    expect(result).toContain('**Redirected from:** Q20793034');
    expect(result).toContain('https://www.wikidata.org/wiki/Q296');
  });

  it('preserves upstream Markdown characters in labels, descriptions and links', async () => {
    const text = 'A*p* `code` <b>tag</b> &copy; [link](javascript:alert)';
    mockFetchEntity.mockResolvedValue({
      id: 'Q1',
      type: 'item',
      labels: { en: text },
      descriptions: { en: text },
      sitelinks: { enwiki: { title: text, url: 'https://example.org/a_(b)' } },
    });
    const markdown = await wikidataEntityResource.handler({ id: 'Q1' }, resourceContext('Q1'));
    const tokens = new MarkdownIt('commonmark')
      .parse(String(markdown), {})
      .flatMap((token) => token.children ?? []);
    expect(
      tokens
        .filter((token) => token.type === 'text')
        .map((token) => token.content)
        .join(''),
    ).toContain(text);
    expect(
      tokens.some((token) => token.type === 'html_inline' || token.type === 'code_inline'),
    ).toBe(false);
    expect(
      tokens.filter((token) => token.type === 'link_open').map((token) => token.attrGet('href')),
    ).toContain('https://example.org/a_(b)');
  });

  it('returns compact markdown for a valid Q-ID', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = await wikidataEntityResource.handler({ id: 'Q76' }, ctx);

    expect(typeof result).toBe('string');
    const text = result as string;
    expect(text).toContain('Q76');
    expect(text).toContain('Barack Obama');
    expect(text).toContain('44th U.S. President');
    expect(text).toContain('Wikidata URL');
    expect(text).toContain('https://www.wikidata.org/wiki/Q76');
  });

  it('includes enwiki Wikipedia link when present', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Wikipedia');
    expect(result).toContain('https://en.wikipedia.org/wiki/Barack_Obama');
  });

  it('includes image (P18) when present', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Image');
    expect(result).toContain('Obama_official_portrait.jpg');
  });

  it('includes instance-of (P31) values', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Instance of');
    expect(result).toContain('Q5');
  });

  it('shows three instance IDs and one image in upstream order for equal ranks', async () => {
    const normal = (content: string) => ({ rank: 'normal', value: { type: 'value', content } });
    mockFetchEntity.mockResolvedValue({
      ...mockItemEntity,
      statements: {
        P31: ['Q8', 'Q2', 'Q5', 'Q3'].map(normal),
        P18: ['Z.jpg', 'A.jpg'].map(normal),
      },
    });
    const text = await wikidataEntityResource.handler({ id: 'Q76' }, resourceContext('Q76'));
    expect(text).toContain('**Instance of:** Q8, Q2, Q5 *(resolve with wikidata_get_labels)*');
    expect(text).toContain('**Image:** Z.jpg');
    expect(text).not.toContain('A.jpg');
  });

  it('selects preferred statements before either display limit', async () => {
    const claims = (rank: string, ...values: string[]) =>
      values.map((content) => ({ rank, value: { type: 'value', content } }));
    mockFetchEntity.mockResolvedValue({
      ...mockItemEntity,
      statements: {
        P31: [
          ...claims('normal', 'Q1', 'Q2', 'Q3'),
          ...claims('preferred', 'Q9', 'Q7', 'Q8', 'Q6'),
        ],
        P18: [...claims('deprecated', 'Old.jpg'), ...claims('preferred', 'New.jpg', 'Other.jpg')],
      },
    });
    const text = await wikidataEntityResource.handler({ id: 'Q76' }, resourceContext('Q76'));
    expect(text).toContain('**Instance of:** Q9, Q7, Q8 *(resolve with wikidata_get_labels)*');
    expect(text).toContain('**Image:** New.jpg');
    expect(text).not.toContain('Old.jpg');
    expect(text).not.toContain('Other.jpg');
  });

  it('omits deprecated-only properties without changing the property count', async () => {
    mockFetchEntity.mockResolvedValue({
      ...mockItemEntity,
      statements: {
        P31: [{ rank: 'deprecated', value: { type: 'value', content: 'Q5' } }],
        P18: [{ rank: 'deprecated', value: { type: 'value', content: 'Old.jpg' } }],
      },
    });
    const text = await wikidataEntityResource.handler({ id: 'Q76' }, resourceContext('Q76'));
    expect(text).not.toContain('**Instance of:**');
    expect(text).not.toContain('**Image:**');
    expect(text).toContain('**Statements:** 2 properties');
  });

  it.each([
    ['somevalue', 'unknown value'],
    ['novalue', 'no value'],
  ])('distinguishes %s from an ID or filename', async (type, expected) => {
    mockFetchEntity.mockResolvedValue({
      ...mockItemEntity,
      statements: {
        P31: [
          { rank: 'deprecated', value: { type: 'value', content: 'Q5' } },
          { rank: 'normal', value: { type } },
        ],
        P18: [
          { rank: 'normal', value: { type: 'value', content: 'Old.jpg' } },
          { rank: 'preferred', value: { type } },
        ],
      },
    });
    const text = await wikidataEntityResource.handler({ id: 'Q76' }, resourceContext('Q76'));
    expect(text).toContain(`**Instance of:** ${expected}\n`);
    expect(text).not.toContain('wikidata_get_labels');
    expect(text).toContain(`**Image:** ${expected}\n`);
  });

  it('includes label count when entity has multiple labels', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Labels available');
  });

  it('includes statement count when entity has statements', async () => {
    mockFetchEntity.mockResolvedValue(mockItemEntity);

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Statements');
    expect(result).toContain('2 properties');
  });

  it('returns compact markdown for a valid P-ID (property entity)', async () => {
    mockFetchEntity.mockResolvedValue(mockPropertyEntity);

    const ctx = resourceContext('P31');
    const result = (await wikidataEntityResource.handler({ id: 'P31' }, ctx)) as string;

    expect(result).toContain('P31');
    expect(result).toContain('instance of');
    expect(result).toContain('Property');
    expect(result).toContain('wikibase-item');
    expect(result).toContain('https://www.wikidata.org/wiki/Property:P31');
  });

  it('throws ValidationError for a malformed ID', async () => {
    const ctx = resourceContext('notanid');
    expect(ctx.recoveryFor('invalid_id')).toEqual({
      recovery: { hint: 'Supply a Q-ID or P-ID such as Q42 or P31.' },
    });
    await expect(wikidataEntityResource.handler({ id: 'notanid' }, ctx)).rejects.toMatchObject({
      code: JsonRpcErrorCode.ValidationError,
      data: { id: 'notanid', reason: 'invalid_id' },
    });
    expect(mockFetchEntity).not.toHaveBeenCalled();
  });

  it('throws NotFound for an unassigned ID (404)', async () => {
    mockFetchEntity.mockRejectedValue(httpError(404));

    const ctx = resourceContext('Q99999999');
    expect(ctx.recoveryFor('entity_not_found')).toEqual({
      recovery: { hint: 'Verify the ID with wikidata_search_entities or wikidata_get_labels.' },
    });
    await expect(wikidataEntityResource.handler({ id: 'Q99999999' }, ctx)).rejects.toMatchObject({
      code: JsonRpcErrorCode.NotFound,
      message: expect.stringContaining('Q99999999'),
      data: { id: 'Q99999999', reason: 'entity_not_found' },
    });
  });

  /** The out-of-range case the resource previously let through as a raw REST error. */
  it('throws NotFound for an out-of-range ID (400)', async () => {
    mockFetchEntity.mockRejectedValue(httpError(400));

    const ctx = resourceContext('Q999999999999');
    await expect(
      wikidataEntityResource.handler({ id: 'Q999999999999' }, ctx),
    ).rejects.toMatchObject({
      code: JsonRpcErrorCode.NotFound,
      message: expect.stringContaining('Q999999999999'),
      data: { id: 'Q999999999999', reason: 'entity_not_found' },
    });
  });

  it('does not expose the internal REST URL or upstream body on a not-found', async () => {
    mockFetchEntity.mockRejectedValue(httpError(400));

    const ctx = resourceContext('Q999999999999');
    const err = await Promise.resolve(
      wikidataEntityResource.handler({ id: 'Q999999999999' }, ctx),
    ).catch((error: unknown) => error);

    expect(err).toBeInstanceOf(Error);
    const message = (err as Error).message;
    expect(message).toBe('No Wikidata entity found for ID "Q999999999999".');
    expect(message).not.toContain('rest.php');
    expect(message).not.toContain('invalid-path-parameter');
    expect(err).toHaveProperty('data', { id: 'Q999999999999', reason: 'entity_not_found' });
  });

  it('re-throws service errors that are not a not-found', async () => {
    mockFetchEntity.mockRejectedValue(new Error('Network failure'));

    const ctx = resourceContext('Q76');
    await expect(wikidataEntityResource.handler({ id: 'Q76' }, ctx)).rejects.toThrow(
      'Network failure',
    );
  });

  it('handles sparse entity with no optional fields', async () => {
    mockFetchEntity.mockResolvedValue({ id: 'Q1', type: 'item' });

    const ctx = resourceContext('Q1');
    const result = (await wikidataEntityResource.handler({ id: 'Q1' }, ctx)) as string;

    expect(result).toContain('Q1');
    expect(result).toContain('Wikidata URL');
    // No Wikipedia link section when no sitelinks
    expect(result).not.toContain('Wikipedia:');
    // No image section
    expect(result).not.toContain('Image:');
  });

  it('handles enwiki sitelink with title but no url', async () => {
    mockFetchEntity.mockResolvedValue({
      id: 'Q999',
      type: 'item',
      sitelinks: { enwiki: { title: 'Some Article' } },
    });

    const ctx = resourceContext('Q999');
    const result = (await wikidataEntityResource.handler({ id: 'Q999' }, ctx)) as string;

    expect(result).toContain('Wikipedia');
    expect(result).toContain('Some Article');
  });

  it('normalizes lowercase ID to uppercase before calling the service', async () => {
    mockFetchEntity.mockResolvedValue({ id: 'Q76', type: 'item' });

    const ctx = resourceContext('q76');
    await wikidataEntityResource.handler({ id: 'q76' }, ctx);

    expect(mockFetchEntity).toHaveBeenCalledWith('Q76', expect.anything());
  });

  it('security: injection attempt in ID is rejected as invalid', async () => {
    const ctx = resourceContext('Q76');
    await expect(
      wikidataEntityResource.handler({ id: '"; DROP TABLE entities; --' }, ctx),
    ).rejects.toMatchObject({ code: expect.any(Number) });
    expect(mockFetchEntity).not.toHaveBeenCalled();
  });

  it('security: API key and env values do not appear in output', async () => {
    process.env['TEST_SECRET_KEY'] = 'supersecret_api_key_12345';
    mockFetchEntity.mockResolvedValue({
      id: 'Q1',
      type: 'item',
      labels: { en: 'Test' },
      descriptions: { en: 'A test entity' },
    });

    const ctx = resourceContext('Q1');
    const result = (await wikidataEntityResource.handler({ id: 'Q1' }, ctx)) as string;

    expect(result).not.toContain('supersecret_api_key_12345');
    delete process.env['TEST_SECRET_KEY'];
  });

  it('handles P18 image with non-string content gracefully', async () => {
    mockFetchEntity.mockResolvedValue({
      id: 'Q76',
      type: 'item',
      statements: {
        P18: [{ rank: 'normal', value: { type: 'value', content: { id: 'Q999' } } }],
      },
    });

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    // No crash — image section omitted when content is not a string
    expect(result).toContain('Q76');
    expect(result).not.toContain('Image:');
  });

  it('handles P31 instance-of with string content value', async () => {
    mockFetchEntity.mockResolvedValue({
      id: 'Q76',
      type: 'item',
      statements: {
        P31: [{ rank: 'normal', value: { type: 'value', content: 'Q5' } }],
      },
    });

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('Instance of');
    expect(result).toContain('Q5');
  });

  /**
   * Q76 carries a mul label and no `en` label in the REST response — the header rendered
   * as a bare QID before the fallback landed.
   */
  it('renders the mul label in the header when the entity has no en label', async () => {
    mockFetchEntity.mockResolvedValue({
      id: 'Q76',
      type: 'item',
      labels: { mul: 'Barack Obama' },
      descriptions: { mul: 'US president' },
    });

    const ctx = resourceContext('Q76');
    const result = (await wikidataEntityResource.handler({ id: 'Q76' }, ctx)) as string;

    expect(result).toContain('# Barack Obama (Q76)');
    expect(result).toContain('**Description:** US president');
  });

  it('prefers an exact en label over the mul fallback in the header', async () => {
    mockFetchEntity.mockResolvedValue({
      id: 'Q42',
      type: 'item',
      labels: { en: 'Douglas Adams', mul: 'D. Adams' },
    });

    const ctx = resourceContext('Q42');
    const result = (await wikidataEntityResource.handler({ id: 'Q42' }, ctx)) as string;

    expect(result).toContain('# Douglas Adams (Q42)');
  });

  it('list() returns static example resources', async () => {
    const list = wikidataEntityResource.list!;
    const listed = await list({} as Parameters<typeof list>[0]);
    expect(listed.resources).toHaveLength(3);
    const uris = listed.resources.map((r) => r.uri);
    expect(uris).toContain('wikidata://entity/Q76');
    expect(uris).toContain('wikidata://entity/Q42');
    expect(uris).toContain('wikidata://entity/P31');
  });
});
