# Icon package implementation plan

Goal: publish every complete Phosphor glyph in six coherent styles through a private, dependency-free React package.

The approved task contract determines the API and file ownership. Generation uses pinned Phosphor assets and metadata;
24/256 scaling preserves its optical proportions. Static modules contain only their own geometry. Context is shared;
the dynamic entry owns the lazy import registry. Client boundaries support providers and ordinary server rendering.
Automatic stroke expansion of other libraries would not produce convincing fill and duotone artwork, so incomplete
supplemental candidates remain in staging and have no public exports.

1. Establish package configuration and contract tests for all variants, accessibility, provider inheritance, refs,
   metadata, deterministic generation, and a real consumer bundle with one named import.
2. Implement strict SVG ingestion, metadata validation and deterministic per-icon TypeScript generation. Reject
   unsupported SVG features rather than silently dropping them. Copy source licenses to build output.
3. Implement context, shared SVG rendering and a separate dynamic entry with literal imports and Suspense.
4. Check supplementary sources for unique glyphs; retain incomplete candidates with provenance in staging.
5. Run build, tests, type checking, lint and format checks. Review output boundaries and document integration,
   counts, limitations and bundle measurement. Commit only owned files on feat/icons; do not push.

Root lockfile and published runtime export changes belong to the orchestrator. Install without writing the root
lockfile during this work; record the necessary normal install in HANDOFF.md.
