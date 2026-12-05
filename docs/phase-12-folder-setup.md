# Phase 12.1 — private folder foundation

Accepted relationship editor: 11.2g3h1. No relationship editor code changes in this phase.

## Appwrite setup (before online testing)
Use the existing Paradox database. Create a table with ID `asset_folders`, name Asset folders. Enable **row security**. At the table level grant only Create to the existing authorized creator role/team (or authenticated users if that is the project's restricted account model). Do NOT grant table-level Read, Update or Delete, and do not grant any access to guests. Each account's row uses its account ID and grants read/update/delete only to that user. The client never reads other creators' rows. Verify row security with two creator accounts before storing real metadata.

Create column `folders` (large string/text, required, capacity at least 250000 UTF-8 bytes; use a larger text type if needed). The row stores JSON metadata for the creator's folder tree. Do not manually create public rows. The client initializes an empty row on first access. No storage bucket changes or existing data migrations are needed. Do not enable the online feature if these permissions cannot be established.

## Scope
- Profile entry point and private library route.
- Empty initial library. Create, edit name/color/category, move via parent selector, copy entire folder subtree with fresh IDs, confirmed recursive metadata deletion.
- Categories None, World, Character, Asset with optional asset purpose. These are labels in 12.1, not links yet.
- Nested folder tree and breadcrumb navigation. Limit: 500 folders, depth 20; no cycles or orphan parents.
- Online persistence uses a single private row; optimistic revision check is not an atomic compare-and-swap. No cross-tab editing recommended until stronger concurrency controls exist.
- Offline preview uses disposable in-memory data, no Appwrite access.
- No uploads, actual world/character links, public sharing, asset imports, file deletion or migration. Folder copy duplicates metadata only.

## Later
12.2 uploads/storage; 12.3 stable world/character and section-specific links (including inherited context from parent folders); 12.4 editor asset pickers; 12.5 migration; 12.6 reference tracking; 12.7 sharing and permissions. Public sharing must remain opt-in and allow withdrawal of artist-owned assets; define what happens to dependent references and explicitly licensed copies before release. Creator-owned starter assets are an optional later addition.

## 12.1a — optional onboarding
A bundled read-only example library uses illustrative Paradox/Ness folder names, not real account data or artwork. Contextual suggestions prefill the ordinary folder dialog; nothing is automatically created. Specialized asset purposes expose empty named slot previews. Artwork and custom purposes remain free-form. Slots are derived from purpose strings and currently contain no file references; actual assignment/upload is 12.2, editor integration 12.4. No schema change or public storage permissions are required. Model checks executed; browser acceptance pending.

## 12.1b — template colors
Suggested folders prefill a consistent color, matching editor tabs where applicable. Suggestion buttons preview the color; creators can override it before saving. Existing folders and arbitrary new folders are unchanged. Six model checks passed; browser acceptance pending.

## 12.1c — creation dialog ergonomics
Fields appear in Name, Category, Asset purpose (when relevant), Parent folder, Color order. Create/Save is on the left and Cancel on the right. New folders inside uncategorized Characters/Worlds groups default to Character/World; recognized template names within Character/Relationships or World folders receive their suggested purpose and color; unknown direct Character/Relationships children default to Asset. Defaults update while entering a name or selecting a parent, but explicit category/purpose/color choices are retained. Editing and copying existing folders never change their metadata automatically. Eight model checks passed; browser acceptance pending.

## 12.1d — dialog button placement
Cancel returns to the left, Create/Save to the right, with the existing wide separation preserved. The native color picker can obscure the left action, so the primary action is now on the opposite side. All fields and contextual defaults are unchanged. Browser acceptance pending.

## 12.1e — repeatable Character suggestion
Uncategorized Characters groups offer a permanent + Character template. It opens the normal creation dialog with an empty name, Character category, and default green color. It remains available after any number of character folders have been created. Other suggestions still suppress duplicates. Four model checks passed; browser acceptance pending.

## 12.2a — offline image asset management
The offline preview alone instantiates the asset controller. It supports PNG/JPEG/WebP/GIF decoding, batch upload, drop zones, one image per named slot, unassigned extra images, preview, rename, move, slot reassignment, replacement, copy and removal. Stable IDs survive rename/move/replace. Copies share the same in-memory File object and receive a new asset ID. Session cap 100 MiB / 500 records, per-file cap 5 MiB / 40 megapixels; reported storage counts unique File objects, not network or disk use. Folder deletion or incompatible purpose changes are blocked until affected assets are moved or unassigned. Folder copies remain structure-only. The sample reset clears disposable images; browser reload discards all sample data. No online storage, public sharing, existing artwork changes or Appwrite mutations. Browser acceptance pending.

## 12.2b — private online persistence (development only)
Before online testing, create the asset_folders table as described above, adding an optional large text column `assets` (capacity at least 250000 UTF-8 bytes). Existing null manifests are interpreted as empty; no migration of character artwork. Enable row security; table-level Create only for authorized creators, no table-level Read/Update/Delete. Existing rows must have exactly owner read/update/delete permissions. Create a separate Storage bucket with ID `asset_library`, name Private Asset Library; enable file security; grant only Create to authorized creators at bucket level, no bucket-level Read/Update/Delete, no guest access. Limit file size to 5 MiB, allowed extensions png,jpg,jpeg,webp,gif. Disable compression or transformations of original files; downloads are checked against recorded MIME and size. Do not change the existing artwork bucket. No API keys in the frontend.
The folder and asset manifests share one private row. Stable asset IDs refer to separate file IDs; copies reuse file IDs, replacement uploads a new file without deleting the old one. Only referenced bytes are counted in the UI (100 MiB limit, 500 entries); actual bucket usage can be higher. Removal unlinks metadata, does NOT physically delete files pending dependency tracking and cleanup in 12.6. A failed upload or uncertain save may leave private orphan files; do not retry until refresh. Multi-tab revision checks reduce conflicts but are not atomic; avoid concurrent editing. Image downloads are lazy and use authenticated requests, object URLs, no public URLs. Permissions must be verified with two accounts, including direct unauthorized row/file read tests, before real use. Online setup and testing are manual; no Appwrite mutations made by this commit. Offline preview remains network isolated. 

## 12.2c — single-bucket compatibility (supersedes separate bucket instructions)
Reuse the existing Artwork bucket; no second bucket or paid upgrade is needed. The creator reported that all 49 audited legacy files were updated and verified with owner read/update/delete plus read("label:paradoxcreator"). Keep the original permission audit privately, outside Git. Shared artwork uploads now request and verify this ACL, including the legacy portrait editor. Private library uploads keep owner-only ACLs. The private online library is intentionally disabled by assetLibraryStorageEnabled until cutover validation. This client switch is not a security boundary.
Before changing production bucket permissions, deploy the compatible shared upload code to Main as a narrowly scoped hotfix (separate approval required), or suspend all live uploads until that code is deployed. Re-audit all legacy files including any new uploads. Enable file security first, preserve creator-label Create, then remove bucket-wide Read/Update/Delete. Test existing profiles from both creator accounts. Verify table row security and owner-only file access using disposable test files and direct requests from a second account; reject guest access. Enable online library only after these checks, in a separate reviewed commit. If legacy access fails before private assets are introduced, restore the previous bucket settings temporarily and diagnose. Never restore broad permissions after private assets are stored. No actual backend settings changed by this commit. No file migration or physical deletion.
