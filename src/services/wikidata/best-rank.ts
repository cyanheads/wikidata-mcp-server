/**
 * @fileoverview Statement selection for one Wikidata property.
 * @module services/wikidata/best-rank
 */

import type { RawStatement } from '@/services/wikidata/types.js';

/** Keep preferred statements if any exist, otherwise normal ones, in upstream order. */
export function bestRank(statements: RawStatement[]): RawStatement[] {
  const preferred = statements.filter((s) => s.rank === 'preferred');
  return preferred.length > 0 ? preferred : statements.filter((s) => s.rank === 'normal');
}
