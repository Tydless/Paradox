# 13.1 — Approved creative effects extension

This addendum extends the approved Universal Text Editor visual and functional contract. It does not replace the original Compact, Standard and Extended mockups. Creator approved all previous proposals and requested image glitch, distortion, mosaic and pixelation. This is design scope, not a claim that the effects are implemented.

## Shared composition tools

Keep the existing permanent toolbar geometry. Additional actions appear in contextual menus or compact overflow/insert controls. One reusable renderer for text effects, illustration effects, frames, decorative dividers and quotations; no separate implementation per Character section. Compact supports inline text effects, spoilers and text style presets. Standard and Extended additionally support quotations, decorative dividers, inline illustrations and their presentation controls. Extended-specific document tools (tables, outline, chapter navigation) remain future scope. Fullscreen available in all editions.

## Illustration presentation (Standard and Extended)
Selection toolbar: Replace, Crop, Effects, Frame, Position, Size, Remove. Effects are non-destructive per placement, not edits to a file or global asset metadata. Use stable authorized artwork references and existing access checks. Original download remains original. Copying a placement may copy style, not upload bytes. Save/cancel/reset and inheritance follow the host document.

Adjustable opacity, vignette (color, strength), soft-edge feathering, grayscale, sepia, saturation, brightness, contrast, blur, color tint, drop shadow, outer glow, rotation, crop, size and position. Reset all, individual reset and compare original. Frame styles: none, minimal, double, elegant corners, futuristic, organic, Polaroid; color, thickness, padding, corner radius and shadow intensity. Keep filters and frames independent so the frame need not distort with the artwork.

Additional digital effects:
- Glitch: horizontal band displacement, controllable intensity/offset and band size, optional RGB channel split and scanlines. Static by default; optional restrained animation, never rapid flashes.
- Distortion: wave/ripple, with bounded strength, wavelength and direction; optional bulge/fisheye-style radial warp where supported. SVG displacement or bounded canvas rendering. Preserve alpha and clip within the illustration's bounds.
- Pixelate: true downsample and nearest-neighbor upscale, adjustable block size; do not merely apply CSS image-rendering to a full-resolution image. Preserve alpha.
- Mosaic: tile the image using averaged square tiles (optional visible grout/gap and color), adjustable tile size. Distinct from hard pixelation.
- Optional RGB split, scanlines and digital noise as individually controllable sub-effects, with stable seed for saved static appearance.
- Allow layering compatible effects with clear fixed render order: source/crop, spatial distortion and pixelation/mosaic, color filters and tint, glitch overlays, edge feather/vignette, opacity, then frame and outer shadow/glow. Effects previews render from source, never accumulate lossy modifications. Bound resolution, effect strength and computational cost; avoid per-frame full-resolution canvas work. Use CSS/SVG for simple effects, canvas for true pixel-based effects where needed, no remote processing, no AI-generated art. Provide normal/static fallback where an effect is unsupported; animated effects obey prefers-reduced-motion and a reader motion toggle.

## Text effects (all configurations)
Normal, glow, shadow, outline, two-color gradient, glitch/RGB offset, ghost opacity, letter spacing. Safe adjustable color and intensity (plus secondary gradient color, shadow offset, etc. as appropriate). Optional gentle shimmer/breathing/glitch motion later only with motion controls and reduced-motion support. Keep actual text selectable and screen-reader readable; no arbitrary user CSS or executable markup. Avoid effects obscuring essential labels.

## Quotations (Standard and Extended)
Dedicated insert/edit dialog, quotation text, optional attribution/source, selected accent color and live preview. Styles: Signature (centered italic, ornamental rules and quote glyph), Classic (left colored bar), Dramatic (centered large text and diamond ornament), Dialogue (speaker name/initial or authorized avatar and bordered speech card). Reuse ordinary text formatting in quotes where appropriate. No automatic placement in profile header; optional signature-quote display there is a later profile-personalization decision.

## Decorative dividers (Standard and Extended)
Minimal, diamond, celestial, ornamental, futuristic; adjustable safe color, width, thickness and spacing. Semantic separation for readers.

## Favorites and presets
Keep approved favorite colors. Named reusable presets for text styles, quotations, illustration effects and frames; typed preset categories prevent accidental cross-application. Save, apply, rename, delete, reset; per-creator settings, isolated across accounts. Preset application copies validated settings to a placement so editing/deleting the preset does not silently alter existing content. Favorites persist across sessions; server persistence schema and limits must be validated during implementation.

## Acceptance and scheduling
The designs and additions are approved requirements, not working controls yet. Keep original approved visual reference; supplementary mockups in conversation are the reference for effects dialogs and quotation styles. Implementation checkpoints 13.2–13.7 may be subdivided internally; do not require individual creator testing for every control. First establish shared document model/renderer and Compact/Standard, then composition effects and presets, integrate with Character sections, test all save/read/reset and Arc/Form inheritance. Image presentation settings must not modify storage permissions, original files, or folder assignments. Existing Folder System and Relationship Editor geometry remain accepted. Validate serialization, sanitization, performance, actual browser rendering and accessibility before final acceptance. No runtime edits in this design-only commit.
