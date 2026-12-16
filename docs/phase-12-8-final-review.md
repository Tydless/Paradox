# 12.8 — Final Folder System Review

Baseline: ff0965c9e0140308e7fbaaecea1aa32e7448dd0a. 12.5b accepted (25/25); 12.6/12.7 not yet live-tested. Final review candidate, not sign-off. No runtime database or file changes by audit.

## Required sharing deployment (one time)
Set up asset_publications per phase-12-7-sharing.md. Appwrite client permission grants are limited to roles the client belongs to; use a narrowly scoped Function instead. See https://appwrite.io/docs/advanced/security/permissions and https://appwrite.io/docs/products/functions/develop.

Create Appwrite Function ID `asset_publication_acl`, Node.js 22 (or supported modern Node runtime), entrypoint index.js, source directory functions/asset-publication-acl (package.json and index.js). Use no public execution permission; Execute only label:paradoxcreator. No event triggers, no schedule, no API key in browser. Enable Function dynamic key scopes rows.read, rows.write, files.read, files.write, users.read; use injected x-appwrite-key and x-appwrite-user-jwt. Execution timeout 300 seconds if supported. Client preflights before uploading copies and polls asynchronous execution for activation/revocation. Keep asset_publications Row Security and Create-only creator table permission; no broader read/update/delete grants. Private originals and asset_folders ACL unchanged. Function uses a server-only lock row in the same table with state lock; if execution crashes and leaves lock, administrator must confirm no execution is active, then remove only that lock row before retrying. Never delete publication journal rows or artwork files as recovery shortcut. Interrupted or failed operations remain recoverable using Finish revocation. No promise of atomicity across file and row requests. If function/table absent, ordinary private library remains usable and new publication blocked.

Snapshots are manual; revocation cannot recall downloaded content. Cross-account security requires real testing.

## Consolidated acceptance (disposable artwork, separate sessions)
1. Open website, profile and editor; create disposable character, connect Character folder, Manage Folders scoped correctly; save/cancel non-artwork edits.
2. Upload/copy/rename/move/replace disposable assets; named slots, gallery, lightbox, Arc/Form inheritance and no flicker; compare normal and transformed forms.
3. Inventory, abilities, backstory, Emotion Sheets and relationship sprites/portraits/decorations/frames/backgrounds/shared gallery/timeline resolve; link/unlink moods and save/reopen.
4. Artwork usage report and card details show saved, potential inherited, shared-file and unknown/no-known-reference status; remove/move/replace/inheritance warnings, cancel preserves data.
5. Owner publishes selected disposable artwork to second creator; only selected copies visible; private originals and unrelated folders remain unreadable by direct ID. Owner profile unchanged. Check recipient character/relationship rendering, shared folder/timeline choice, read-only list.
6. Recipient cannot update/delete publication or file; third creator and logged-out guest cannot read/list or mutate row or file. Verify direct Appwrite requests, not only hidden UI controls.
7. Revoke and refresh; verify direct file access denied, private originals intact; interrupted publication/revocation recoverable, missing Function fails closed before copy. Verify no broad ACL or original permission change.
8. Plot, Storytelling and avatars remain functional. No actual storage deletion; storage-only files and inaccessible data outside dependency scan.

## Exit criteria
Eight groups accepted including direct API permission checks. Main unchanged. If Function deployment or permission testing is incomplete, sharing is a blocker for full acceptance. Do not mark security complete or permanently delete legacy blobs until verified. Non-security-related next-phase design work can proceed separately if desired.

Automated tests: syntax, isolated mocked Function operations; no live account/browser test executed by assistant.
