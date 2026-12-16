# Phase 12.5a — legacy artwork audit

**Baseline:** `22bed5b2a37480824f0adc2691e067d9acc7f8b7` (12.4e4a), development/phase-11-editor.
**Scope:** static review of all 18 runtime JavaScript files, script entry point, existing preview test entry points and Phase 12 setup documentation. The creator reported 12.4e4a working. No live Appwrite account, storage inventory or browser session was inspected. This is a source audit, not an inventory of actual uploaded files.

## 1. Character artwork reference register

References below refer to the baseline commit, not mutable branch line numbers. A file ID identifies storage bytes; a manifest asset ID identifies an assignment; a folder ID identifies a collection. They are not interchangeable.

| Surface | Legacy saved references | Current folder authority | Migration decision |
| --- | --- | --- | --- |
| Portrait, full-body, turnaround | root/variant portraitId, fullBodyId, sideViewId, rightSideViewId, backViewId; Arc I right side lives in version JSON | Portraits portrait/showcase, Turnaround front/side-left/side-right/back; arc/form resolver | Preserve populated destination slots; offer old fullBodyId for Front or Showcase explicitly when ambiguous. Never crop automatically. |
| Additional gallery | profileArtwork[].fileId, item ID/title/order/layout metadata | Artwork collection, asset names and manifest order | Import only selected originals into appropriate gallery; preserve or report caption/order/layout differences. |
| Emotion Sheet | emotionSheetId on Arc I or variant | Emotion sheets / sheet | One slot; honor explicitly empty personality. |
| Inventory | inventory.bag.closedImageId/openImageId, inventory.items[].imageId | bag-closed/bag-open; item imageIdAsset | Keep item IDs and layout/drop-area metadata; no guessing from filenames. |
| Abilities | abilityEntries[].iconId/imageId | iconIdAsset/imageIdAsset; effective ability form | Preserve built-in icons and form inheritance. |
| Backstory | backstoryBlocks[].imageId/backgroundId | imageIdAsset/backgroundIdAsset | Keep chapter ID, text, fit, alignment, opacity and position. |
| Relationship full-body | overview.artId, entry.reactionId, library[].fileId via defaultReactionLibraryId/reactionLibraryId | Relationship sprites expression; then Front/Showcase | Manual expression assignment if old per-target illustrations differ for the same mood; retain layout and dialogue. |
| Relationship portraits | portraitSettings.imageId, library via entry.portraitLibraryId | Overview ordinary Character Portrait; details emotion portrait then ordinary portrait | Do not resurrect separate portrait; retain old file for explicit mood assignment if desired. |
| Relationship background | overview.backgroundId, entry.reactionBackgroundId | backgroundIdAsset/reactionBackgroundIdAsset | Preserve default/override gradients and layout. |
| Frames | portraitSettings.frameId/customFrame, perspective portraitFrameColor | frameChoice manifest ID, or existing named frame slot when legacy global mode applies | Preserve standard frame, color and animation; multiple custom frames selectable. |
| Emotional decorations | library via symbolLibraryId, legacy mood/source fields | Relationship emotional decorations mood slot; independent linked/unlinked moods | Retain decorations; no automatic conversion of symbols into portraits. |
| Shared pair gallery | pair.artwork[].fileId | pair.sharedFolderId; one explicitly selected pair collection | Preserve canonical pair owner and Arc, no duplicate upload; confirm original captions/order if changed. |
| Pair timeline | pair.timeline[].imageId/backgroundId | imageIdAsset/backgroundIdAsset, eligible pair Timeline Artwork folders | Preserve text/formatting and pair ownership; do not treat as ordinary Backstory. |

Reference containers: raw character row, characterVersions.arcs (Arc I special root/arc storage, later normal data and all forms including disabled versions), relationshipOverview and relationshipArcOverviews, relationshipPairs and relationshipArcPairs. See scripts/characters.js:225–265,295–319; scripts/relationships.js:31–46,309–319,337–351,407–421,666–688; scripts/inventory.js:5–15; scripts/abilities.js:3–8; scripts/backstory.js:2–7. Scan raw stored JSON as well as validated projections: an invalid/unknown version must block destructive cleanup, not silently vanish through a fallback parser.

## 2. Legacy readers and writer paths

| Location | Finding | Action |
| --- | --- | --- |
| scripts/characters.js:294–319 | successful linked private snapshot clears old visual fields; unlinked or unavailable snapshot returns raw saved artwork | Retain compatibility until per-profile migration/publication is verified. Distinguish missing connection from network/ACL failure. Do not republish private data. |
| scripts/asset-picker.js:144–177,187–229 | module and pair resolution retains legacy IDs for unlinked contexts; connected contexts use stable IDs or empty | Preserve resolver and source scope; explicit migration only. |
| scripts/core.js:65–91 | common image renderer can load raw storage IDs or verified private bindings, and has compatibility fallback | Keep generic renderer; never bypass ACL or use raw private file IDs to evade verification. |
| scripts/editor.js:112–238 | openImageDialog has no call sites in reviewed runtime scripts | Dead-code candidate after preview/route regression check. |
| scripts/editor.js:2–110; scripts/artwork.js:31–84 | standalone version image uploads and gallery editor remain; unified version management is embedded at editor.js:303 and old gallery entry at editor.js:56 is non-embedded | Retire standalone image controls after checking all entry points; do not remove version metadata controls or gallery/lightbox rendering. |
| scripts/characters.js:208; scripts/editor.js:492,503 | Emotion Sheet direct upload path remains for creation/unlinked records; unified save still processes pending legacy uploads | New profile must be saved and folder connected before artwork selection, or provide an explicit staged private workflow. Do not remove generic draft handling before all callers migrated. |
| scripts/inventory.js:548,586; abilities.js:73,112; backstory.js:79,106 | legacy upload controls/save paths remain as compatibility branches | Replace with explicit folder connection/retry state and asset selections, preserving existing non-artwork edits. |
| scripts/relationships.js:579,654,845,1096,1364 | shared gallery upload, generic library/image fields and standalone reaction/background writers remain | Audit embedded and standalone routes independently; remove obsolete upload controls only when replacement exists. Keep relationship text, barometers, layout and pair save behavior. |
| scripts/folder-assets.js:29–67; folder-storage.js:25–50 | authoritative private asset upload, assignment, replace/remove and manifest persistence | Keep. Removing a manifest assignment does not establish that bytes are unused. |

The old helper `uploadPlotImage` (scripts/plot.js:124–135) has 14 call sites across character and non-character code in the baseline (excluding its definition). It is **not** safe to delete wholesale. Plot category covers/background (plot.js:165,191; coverImageId), Storytelling (storytelling.js:204–237; coverId/backgroundId, crop metadata), and creator avatars (creators.js:135–152; account prefs.paradoxAvatarId) still depend on it. Keep those live consumers outside the Character cleanup scope; include them in any future bucket-wide dependency scan. Also preserve built-in icons, placeholders and packaged resources.

## 3. Security and migration blockers

- Legacy upload ACL grants owner read/update/delete plus read to the paradoxcreator label (plot.js:120–135). Private folder source checks exact owner-only ACL for the manifest and each blob (asset-picker.js:68–81; folder-storage.js:25–50). A legacy file cannot simply be registered as a private asset with its old ACL. Do not silently downgrade existing shared visibility, broaden private ACLs or alter another creator's data.
- Prefer an explicitly approved import of verified owner-controlled bytes into owner-only storage, preserving the legacy original until sharing and dependency validation. Reuse an existing verified private file where suitable; separate manifest assignments can reference the same bytes. Account/file ownership, MIME, size, limits and authorization must be verified; another creator's image requires permission. Migration may temporarily use extra storage.
- Connected empty folders are intentional authoritative empty states. Do not auto-fill them with obsolete artwork. Present an opt-in preview for each slot/reference: keep current, import selected old image, skip, or resolve conflict. Never overwrite an occupied slot automatically. Do not infer emotion or relationship from filenames.
- The private snapshot currently belongs to the viewer, not a published character asset registry. A different creator can still see legacy references rather than the owner's new private art. 12.7 needs explicit sharing/publication design and owner/other-creator/guest tests before removing those compatibility reads.
- Existing shared-pair folders can be selected in Shared Content for accessible same-library participants, but do not yet appear in both independently scoped Manage Folders trees. This is a known 12.7 follow-up, not a reason to grant broad access.
- Old single-slot portrait metadata is normalized on read in folders.js/folder-storage.js and asset-picker.js. Its former portrait assignment becomes unassigned. Preserve file bytes and assignment IDs; do not assume old raw stored manifest has already been rewritten.
- Folder store uses revision checks and bounded manifests (folder-storage.js:35–45); character saves check revisions (editor.js:477–499). Migration across these records is not atomic. Use a retryable journal/checkpoints, re-read before writes, and retain originals on partial failure. Never claim transactional guarantees across Appwrite requests.

## 4. Recommended 12.5b / 12.5c implementation sequence

1. Build a read-only per-owner migration preview from raw profiles, versions and private manifest. List each source file, destination, conflict, missing/denied file and metadata differences. No network writes in preview. Scope by stable character/arc/form/pair IDs, not names.
2. Allow selected imports only; protect existing assets, validate ownership/limits, stage private bytes, persist stable references and verify by re-reading. Keep original IDs in migration record or backup until sharing cutover. Handle interrupted/repeated attempts without multiplying assignments.
3. Disable obsolete direct character upload entry points in connected editors, including legacy standalone routes. Provide clear unlinked/unavailable messaging and a supported creation flow. Preserve other modules, non-artwork drafts, layout, and shared legacy reads until verified replacement. Remove unreachable code only after route and preview tests.
4. 12.5c: candidate report only (unreferenced by inspected records / unknown / protected). Do not label any file globally orphaned without complete dependency visibility. Report inaccessible or malformed records as blockers.
5. 12.6: build complete dependency register covering raw and projected refs, all versions, pair records, shared folder links, repeated file IDs across manifests, creator avatars and Plot/Storytelling. Include pending migration and recovery records. User-visible warnings before removal.
6. 12.7: verify publication/sharing and permission changes with distinct accounts and guests. Only after 12.6 + 12.7 and a verified backup, consider separately confirmed byte deletion. No automatic permanent deletion in 12.5.

## 5. Acceptance gates for the later implementation

- Dry run produces no storage/database mutation; existing connected empty slots remain empty.
- Existing populated slots and independently assigned mood/frame assets are not overwritten.
- Same source referenced by several items/versions is accounted for, including inactive/disabled versions; ambiguous refs require explicit choice.
- Corrupt or inaccessible records, missing blobs and ownership mismatches block cleanup.
- Migration interrupted after upload or metadata save can be resumed safely; concurrent changes are detected.
- Character edit Save/Cancel and folder refresh do not resurrect obsolete artwork or discard drafts.
- Profile and all Relationship views retain correct fallback order and no placeholder flicker.
- Plot covers/background, Storytelling artwork and creator avatars remain functional.
- Owner, second creator and guest permission tests before legacy read removal.
- A file with any unresolved reference is never deleted. No deletion until explicit approval.

## 6. Status

12.5a complete as a static audit. Documentation-only change. No runtime edits, storage changes, migrations, deletes or permission changes. The next development task is 12.5b, beginning with the read-only migration preview. Exact live asset counts and actual migration candidates remain unknown until a creator-side inventory is obtained. Full regression and cross-account testing remain outstanding.
