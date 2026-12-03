# Phase 11.1 — Editor audit
Baseline: e410e26cac0cc10af0d61cd3fe3204df32eb1f6b

- editor.js: original row fields and version metadata use separate save paths; original Arc I normal is stored partly in the row, other versions inside characterVersions.
- inventory.js: separate item and layout editors patch characterVersions.
- abilities.js, backstory.js, artwork.js: independent drafts, image uploads and conflict checks.
- relationships.js: directional perspectives and arc-based records. Shared content uses a deterministic pair owner and may patch a different character row. UI read-only is not authorization; multi-row writes are not atomic.
- Existing version readers normalize known keys. Update readers before adding race, former names, transformation titles, inheritance, rotation/mirroring. Preserve old values and image IDs; do not assume new Appwrite columns exist.
- Preserve conflict checks, private uploads and original files. Keep historical ability notes even if hidden.

11.2a: first editor shell with seven colored tabs, wide layout, retained DOM inputs and existing save path. Legacy feature editors remain separate pending draft integration.
Next: shared session and version selection, embedded feature editors, safe inheritance and per-version drafts; reusable controls, validation and reset/delete semantics; image management; profile age/race and clickable gender/pronouns; direct inventory resize, rotation, mirror and independent drop range. Test before removing old code.
Deferred: dynamic relationship timeline states, configurable world eras, profile theme and layout designer, expanded gender identities/flag customization.

11.2b: embed original-form ability cards, illustrated chapters and artwork manager with a shared pending upload map and one character-row save. Retain independent editors for other versions, inventory, relationships and image slots. Main cancellation checks embedded drafts. No schema change.

11.2c: embed existing inventory and layout in one section with a shared draft and upload map. Existing rotation, size, layers and drop area preserved. Direct resize handles, mirroring, copy-from-version integration and all-version support remain pending.

11.2d: embed current-character relationships, reusable expression library and visual portrait/bubble editor. Shared content and illustrated timeline stay in the same workspace; pair records on current row join global save. Other-row pair records use explicit separate save with conflict checks and existing permissions; main save blocks while an external draft is dirty. No other-character perspective is edited. Preset types, merged directional arrows and final layout still pending.

11.2e: mount existing arc/form manager as retained dialog using the main editor's version metadata object and pending image collector. Main Save includes changes to versions; original Core Info life status remains the only control for Arc I, and disabling Arc I is temporarily prevented in this dialog while its original fields are the main workspace. Normal-form copies from Arc I use saved details, not pending base feature drafts; alternative versions retain existing fields and pending image uploads. Legacy entry points for other versions remain available until 11.2f. No schema changes; inheritance, per-version tabs, renamed names/title formatting and final reset/delete rules not implemented.

11.2f1: version selectors, retained per-version workspaces, version-targeted feature collectors and one relationship workspace per arc. Explicit form content modes for personality, backstory, abilities and inventory: custom/inherit/empty; old forms default to custom, new forms inherit personality/backstory. Inherited profile values resolve at read time. Hidden custom drafts retained. Version metadata manager keeps image slots and no longer duplicates text controls; mounted forms cannot be deleted or arcs disabled until the editing session ends. Remaining: field-level core inheritance, live inherited preview, copy from pending drafts, unified image-slot draft for original form, title/name/race changes, final layout/reset/deletion and integration tests.

11.2f2: add field-level inheritance for existing Core fields and appearance/basic points, text/list previews of inherited pending content, snapshot copies including pending upload references, retained upload map filtered to referenced IDs, independent gender radio groups, synchronized arc life status, and safe removal of mounted transformation drafts. Existing forms default custom; new transformations inherit age/pronouns/gender plus personality/backstory. Remaining limitations: original image slots still have independent saves, inherited preview is text/list rather than full artwork, copied pending images may not render until saved, disabled arc restriction remains, race/rename/title, normal-form deletion and section reset deferred to later steps. No production deployment. Browser verification required.
