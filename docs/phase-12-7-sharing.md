# Phase 12.7 — sharing & permissions

## Required one-time Appwrite setup
In the same database as asset_folders, create table ID `asset_publications` (Artwork publications). Enable Row Security. Table permissions: only Create for the existing paradoxcreator label. No table-level Read, Update, Delete, or guest/public access. Keep the existing artwork bucket's File Security enabled; no bucket-level Read/Update/Delete grants. Keep the existing private asset_folders table unchanged.

Required columns:
- ownerId, characterId, recipientId: Varchar 36 each.
- state: Varchar 16 (staging, active, revoking, revoked).
- folders, assets: large text, each capable of at least 250000 UTF-8 bytes.

No manual rows, API key in browser, broad ACL, or changes to original file permissions. Appwrite references: https://appwrite.io/docs/products/databases/tablesdb/permissions and https://appwrite.io/docs/references/cloud/client-web/storage . Individual read grants must be tested with actual separate accounts. If Appwrite rejects the client grant (401/403), do NOT weaken permissions. A trusted server-side Appwrite Function verifying the owner and selected recipient is required before enabling publication in that deployment.

## Workflow
My Asset Library / Manage Folders → Sharing & permissions. Select a character whose saved createdById is your account and whose library root is unique, choose the recipient, then check only the assets intended for disclosure. Snapshot includes the selected folders, necessary version metadata and copies of selected bytes; not the rest of the library. Existing stable asset and folder IDs survive the snapshot. Confirm publication. Copies initially owner-only, journal saved before granting read, row becomes active last. No recipient update/delete permissions. The private library and original ACL remain strict. Snapshots are read-only and manual; revoke prior snapshot then publish a new one to reflect edits. Multiple recipients require separate snapshots. Recipients can download disclosed images; revocation cannot recall copies already downloaded or displayed.

For interruption: use Finish revocation before retry. Revocation first removes manifest recipient read access, then removes each copy's recipient read access, then marks revoked. If a copy or journal write fails before staging, private unreferenced copies may remain; no permanent cleanup in this phase. Cross-record writes are not atomic; avoid simultaneous publication/revocation from different tabs. A race or outage can require owner retry. Do not claim access revoked until the UI confirms completion. No original file is modified or deleted. Publication copies count toward actual bucket storage even though they are not in the private manifest.

## Reader behavior
Owner library is still used normally. For other creators, accessible active snapshots are validated against saved character owner, exact row/file ACL, selected character scope and file metadata; missing/invalid snapshots are not merged. Duplicate publications or local ID collisions fail closed for that character. Every new shared image read rechecks the publication and file. Legacy profile fallback remains where no snapshot is available. The recipient cannot browse/edit the sender's private folder tree. Shared pair selection can reference eligible shared folder or timeline asset IDs in published snapshots using the existing canonical pair record. The original owner maintains the actual folder; the read-only Shared with me list is accessible from sharing controls. Existing character metadata and canonical shared record write policy unchanged, not an artwork grant of profile edit permission.

## 12.8 security gates (live testing required)
1. Owner original file and manifest ACLs unchanged. Select one image; ensure no unselected image or unrelated folder becomes readable.
2. Recipient can read active selected copies and resolve connected character portrait, gallery and relationship assets; cannot PATCH/DELETE publication row or copy. No access to owner-only original IDs or private manifest.
3. Third creator and guest cannot list/read publication row or copy by direct ID, or update either.
4. Revoke: recipient loses row and direct file access after refresh, owner originals unaffected. Previously downloaded files are outside app control.
5. Interrupt publishing/revoking; recover via Finish revocation, never broaden ACL. Confirm rejected client grant does not grant public access.
6. Verify eligible published shared pair gallery/timeline on both profiles; source folder remains editable only by owner.
7. Test all 12.6 dependency indicators and warnings; publication refs appear in owner scan. No storage byte deletion.
8. Verify existing folder/profile editor behavior; missing sharing table must not block private artwork. No merge to Main until real security tests pass.

Known scope limits: snapshots, not continuous sync; owner-only private source remains separate; no globally complete dependency scan; profile ownership metadata relies on current saved character createdById and existing character-table access policy. Client code is not an authorization boundary; Appwrite permissions must be tested directly. 

## Superseded permission execution (12.8)
Deploy the server-only Function described in [12.8 final review](phase-12-8-final-review.md). Preflight blocks new copies if the Function is missing. Do not weaken existing permissions. Actual account checks remain mandatory.
