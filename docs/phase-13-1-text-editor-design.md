# 13.1 — Universal Text Editor: approved visual and functional contract

Status: Creator approved the Compact, Standard and Extended designs, contextual toolbar, spoiler behavior, and favorite text colors on 16 December 2026. Preserve the approved design rather than treating it as loose inspiration. The accepted runtime baseline is Polish 2 (3a5640c18413475cd895fa2c7b417816dd4a4700).

Open [the frozen vector design reference](text-editor-design.html) locally in a browser. It is an offline static reference, NOT a working editor. The original conversation mockups are authoritative; this reference reproduces their layout, geometry, palette and example content. No production code is changed in 13.1.

## Visual contract

- All editions use dark angular Paradox surfaces, thin muted cyan-gray borders, turquoise accents, purple section headers, restrained highlights. No rounded generic word processor skin. Use existing Paradox heading and body fonts in the production UI.
- Compact: label above field, one toolbar at its top, dark writing surface, slim footer for live word and character counts. Bold, italic, underline, strikethrough, text color, highlighting, undo, redo, expand. Grow vertically as needed; toolbar wraps at narrow widths without horizontal page overflow.
- Standard: purple section header with Editor / Preview on the right, two toolbar rows. First row: paragraph/heading dropdown, font size, bold/italic/underline/strike, text color, highlighter, undo/redo and expand. Second row: four alignments, bullet/number lists, quote, link, horizontal divider, spoiler, clear formatting; indentation accessible without displacing agreed controls (e.g. overflow at narrow widths). Dark writing area with immediate visual formatting. Footer shows live counts and local-draft status, never a false saved indicator.
- Extended: same engine, Writing Studio header, wider toolbar including tables, linked illustrations and reader preview, collapsible document/heading outline on left, large centered writing canvas, focus/fullscreen mode and zoom/status footer. Chapter navigation belongs to the host application, not duplicated in the text engine. Deferred until World/Storytelling use cases; its approved visual design is not discarded.
- Contextual toolbar on nonempty text selection: B/I/U/S, color and spoiler in the floating strip. Position near selection, clamp to visible viewport, avoid losing the selection when using a toolbar. Hide when selection ends; keyboard-accessible permanent controls remain available.
- Palette: grid of twelve initial swatches (#e1e6ed, #29e8f1, #78aef5, #ad98ef, #e49ac8, #ee858e, #e8b56e, #eadb7c, #85ce9e, #a1abb9, #ffffff, #252831). Show selected swatch, custom hex entry, color preview, Save favorite, Favorite colors, Restore default. Use same visual picker for text color and highlighting. Favorites are per creator, reusable across editor instances; persist through reload, no sharing of private preferences. Allow removal of favorites. Default text color follows reader theme, not a hardcoded literal.
- Spoilers: mark selected text, optionally set custom label (e.g. Arc II — Spoiler), show hidden reader content behind an eye-off/reveal control; click or keyboard activate to reveal and conceal again. Keep spoiler source visible in editing mode, with an explicit marker. Preview starts concealed. A spoiler is a visual concealment feature, NOT an authorization/privacy boundary. No automatic Arc-based access rules unless separately agreed.

## Behavior and safety contract

One shared engine and renderer, not three duplicated editors. Per-instance configuration determines tools. Structured fields (name, age, pronouns, item names) stay ordinary inputs. Formatting is WYSIWYG; no HTML/Markdown knowledge required. Toolbar operations must affect the selection or caret, not merely toggle cosmetic buttons. Maintain undo/redo, pasted plain/rich text sanitization, selection restoration and keyboard shortcuts. Use a versioned validated document format and safe renderer; reject executable markup, unsafe URL schemes, arbitrary styles and remote image embedding. Legacy plain text remains readable and editable without silent transformation or loss. Preserve existing save/cancel/reset semantics, Arc/Form inheritance and length limits; drafts must not leak into other fields or accounts. No destructive migration. Measure serialized content limits before save.

## Integration map

Compact: profile description, Information Notes, Appearance Notes, shorter item/ability descriptions where appropriate.
Standard: longer Personality notes and points where appropriate, Backstory chapter text, Abilities, Inventory, Relationships descriptions/dialogue/timeline text where appropriate. Final field-by-field map in 13.5; short structured labels remain plain.
Extended: future World, Plot and Storytelling work; not required for initial Character integration. Linked illustrations use approved asset references when implemented, not new uploads.
All reader surfaces that receive formatted content must render it consistently with the same validated engine. Spoiler state is local to the reader/preview, not persisted as a content change.

## Development and acceptance

13.1 design approval (this commit).
13.2 reusable engine and actual Compact/Standard UI, matching the reference.
13.3 complete tools, contextual selection, palette/favorites, spoiler editing and preview.
13.4 safe serialization and rendering, old content compatibility.
13.5 integrate into Character Editor.
13.6 preserve version inheritance, draft boundaries and shared relationship editing.
13.7 final functional + visual review.

These are internal implementation checkpoints, not separate design revisions or a request for the Creator to test every intermediate commit. Before requesting broad acceptance, compare actual browser captures at representative desktop and narrow/mobile widths with the reference. Verify proportions, toolbar grouping, color, typography, placement, editor and preview state, long text and overflow. Test real formatting operations, selected text, undo/redo, pasted content, favorite persistence, spoiler reveal/conceal, save/cancel/reset, and legacy text; no inert placeholders presented as working controls. Any material departure from this visual contract must be explained and approved before changing it. Keep the current Character Editor geometry, Relationship Editor and Folder System unchanged except where integrating the text component requires a documented change. The design is locked, not the implementation details; accessibility and safety adaptations may be necessary and should be disclosed.

No implementation or live browser tests are claimed for this design-only commit.
