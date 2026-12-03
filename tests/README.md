# Phase 11.2g: offline preview
Download the development branch ZIP, extract it, and open tests/editor-preview.html in a modern browser.
If opening a local file does not load scripts/fonts, serve the extracted folder locally, e.g. run `python -m http.server 8765` (or `py -m http.server 8765` on Windows) from its root and visit http://localhost:8765/tests/editor-preview.html.
Do not sign into Appwrite or open index.html for this test. The preview loads the actual editor/profile scripts and styles but substitutes an in-memory sample transport. Its CSP blocks network connections. Reset or refresh restores sample data. The optional smoke test drives the real controls and checks one combined local save.
This is not a production authentication, storage permission or cross-creator test. Actual browser results remain to be collected; any failures should be addressed before merging. Existing unfinished design features remain deferred as documented in the audit.
