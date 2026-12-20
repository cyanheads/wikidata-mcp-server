# SPARQL patterns

Use these patterns with `wikidata_sparql_query`. Resolve and verify the IDs appropriate to the task before substituting them. Examples use Douglas Adams (`Q42`), occupation (`P106`), human (`Q5`), spouse (`P26`), start/end time (`P580`/`P582`), instance of (`P31`), and subclass of (`P279`). Example results are bounded; they are not an inventory of Wikidata.

## Namespaces and direct claims

`wd:` names entities; `wdt:` reads direct, truthy claims. Truthy claims use the best non-deprecated rank for each subject/property: preferred statements when any exist, otherwise normal statements. They omit qualifiers and references. “Truthy” is a rank-selection rule, not a guarantee of factual truth. `wikidata_get_statements` with `rank: "best"` returns the same statements, with their qualifiers and references.

```sparql
SELECT ?occupation ?occupationLabel WHERE {
  wd:Q42 wdt:P106 ?occupation .
}
ORDER BY ?occupation
LIMIT 20
```

The server injects `wd:`, `wdt:`, `p:`, `ps:`, `pq:`, `wikibase:`, `bd:`, `rdfs:`, and `schema:` unless the query declares them. The Query Service predeclares prefixes such as `xsd:`, `mwapi:`, and `wdsubgraph:`. Declare prefixes absent from both sets. The server also injects a label service when label, description, or alias variables request it and the query has no label service of its own. Names such as `?occupationLabel` correspond to `?occupation`.

## Statement nodes and qualifiers

`p:` reaches the statement node; `ps:` reads its main value; `pq:` reads a qualifier. Unlike `wdt:`, this route can include deprecated statements. Inspect or filter rank deliberately. Missing date qualifiers are left unbound here; they do not establish that the relationship continues today.

```sparql
SELECT ?statement ?spouse ?spouseLabel ?rank ?start ?end WHERE {
  wd:Q42 p:P26 ?statement .
  ?statement ps:P26 ?spouse ; wikibase:rank ?rank .
  OPTIONAL { ?statement pq:P580 ?start . }
  OPTIONAL { ?statement pq:P582 ?end . }
}
ORDER BY ?statement ?start ?end
LIMIT 20
```

For reference detail and normalized value precision, retrieve the entity's relevant property with `wikidata_get_statements`. Do not treat a plain time literal projected by SPARQL as evidence of day-level precision.

## Class membership

The path `/` composes predicates; `*` allows zero or more repetitions. `wdt:P31/wdt:P279*` finds instances of a class or its subclasses. Use this only when subclass inclusion matches the question; direct `wdt:P31` asks a narrower question. Broad paths can be expensive even with a small LIMIT.

```sparql
SELECT DISTINCT ?item ?itemLabel WHERE {
  VALUES ?item { wd:Q42 }
  ?item wdt:P31/wdt:P279* wd:Q5 .
}
ORDER BY ?item
LIMIT 20
```

Replace the seed VALUES with a selective task-specific relationship when expanding beyond known items.

## Search a name within a class

Use `wikibase:mwapi` with `EntitySearch` to find name candidates, then filter them by known claims. This example uses direct, best-rank claims for human (`P31` → `Q5`) and United Kingdom citizenship (`P27` → `Q145`).

```sparql
SELECT ?item ?itemLabel ?itemDescription WHERE {
  SERVICE wikibase:mwapi {
    bd:serviceParam wikibase:endpoint "www.wikidata.org";
                    wikibase:api "EntitySearch";
                    mwapi:search "John Smith";
                    mwapi:language "en";
                    wikibase:limit 50 .
    ?item wikibase:apiOutputItem mwapi:item .
    ?searchRank wikibase:apiOrdinal true .
  }
  ?item wdt:P31 wd:Q5 ; wdt:P27 wd:Q145 .
}
ORDER BY ?searchRank ?item
LIMIT 20
```

`wikibase:limit` caps the candidates fetched before filtering, and the outer `LIMIT` caps the rows returned afterward. Use the descriptions and relevant statements to verify identity. Candidates outside the search bound may also meet the filters.

## Scholarly articles

Use `graph: "scholarly"` when all the triples you need belong to articles. For a single DOI or PMID lookup, `wikidata_resolve_external_id` searches both graphs. To get a paper and its authors together, run this SELECT on the scholarly graph.

```sparql
SELECT ?paper ?paperLabel ?author WHERE {
  ?paper wdt:P356 "10.1038/NATURE14539" ; wdt:P50 ?author .
}
ORDER BY ?author
LIMIT 5
```

The injected label service runs on the selected graph. It can label the paper there, but authors and journals may have labels only on the main graph. Pass their IDs to `wikidata_get_labels` or join `SERVICE wdsubgraph:wikidata_main { ?author rdfs:label ?name . FILTER(lang(?name) = "en") }` inside the `WHERE` block. The Query Service predeclares `wdsubgraph:`.

For a join from the default `main` graph, put article patterns inside `SERVICE wdsubgraph:scholarly_articles`. In this example, the inner label service reads the paper title. The `BIND` makes `?paperLabel` visible outside the block. Without it, the variable comes back unbound. When you write a label service explicitly, the server skips injection. Add a top-level label service if you also need main-graph labels.

```sparql
SELECT ?paper ?paperLabel WHERE {
  SERVICE wdsubgraph:scholarly_articles {
    ?paper wdt:P356 "10.1038/NATURE14539" .
    BIND(?paperLabel AS ?paperLabel)
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en" . }
  }
}
LIMIT 5
```

## Counts and pages

Count distinct entities when joins can produce several rows per entity. This example counts occupation values, not people or all statement ranks:

```sparql
SELECT (COUNT(DISTINCT ?occupation) AS ?count) WHERE {
  wd:Q42 wdt:P106 ?occupation .
}
```

For row retrieval, add `ORDER BY` over keys that distinguish the projected rows, then `LIMIT` and `OFFSET`. A call returns at most 4,000 rows, so use a LIMIT of at most 4,000 and advance OFFSET by the LIMIT. A result with more rows than that comes back as its first 4,000 with `truncated`, `shown`, `cap`, and a notice. Rather than treating those rows as the whole set, narrow the conditions or aggregate, and page with ORDER BY, LIMIT, and OFFSET only a result not much larger than 4,000 rows. Separate requests do not share a snapshot of the changing graph.

```sparql
SELECT DISTINCT ?occupation WHERE {
  wd:Q42 wdt:P106 ?occupation .
}
ORDER BY ?occupation
LIMIT 20
OFFSET 0
```

The response's `totalCount` counts the rows that execution produced, and appears only when the whole result was read. It is not the count of every match beyond the query's LIMIT, and a truncated result carries none. Check the notice and `truncated` before using rows as a complete set.

## Official references

- [Wikidata SPARQL tutorial](https://www.wikidata.org/wiki/Wikidata:SPARQL_tutorial): property paths, qualifiers, and aggregates.
- [Wikibase RDF format](https://www.mediawiki.org/wiki/Wikibase/Indexing/RDF_Dump_Format): truthy and full statements, namespaces, and value representation.
- [Wikidata ranking](https://www.wikidata.org/wiki/Help:Ranking): selection by rank and its interpretation.
