<h1>
  MindsKit
  <img
    src="public/glossy-purple-slime-tool-buddy.png"
    alt="Logo"
    width="48"
    height="48"
    align="center"
  />
</h1>

> A privacy-first developer toolbox that runs entirely in your browser.

![Version](https://img.shields.io/badge/version-1.5.0-ad60fb?style=flat-square) [![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square)](https://vite.dev/)

MindsKit is a focused collection of tools for formatting data, transforming text, encoding values, and generating identifiers. Paste your content, process it locally, and copy the result—nothing is uploaded to a server.

Press <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd> anywhere to search tools, pinned tools, and recent tools.

## Available tools

### Formatters

- JSON Formatter, Minifier, and Validator, with a warning when numbers are too large or too precise for JavaScript and may change
- JSON Data Generator for schema-based fictional records, with copy/download and transfer to SQL INSERT
- XML Formatter, Minifier, and Validator (also as WSDL and SOAP formatters) that keep text content, `xml:space="preserve"`, the DOCTYPE, comments, and processing instructions

### SQL

- SQL Formatter with PostgreSQL, MySQL, and SQL Server dialects, indentation, and keyword casing
- SQL Minifier that removes comments and unnecessary whitespace while keeping quoted values and identifiers intact
- SQL Parameters Preview for `?`, `$1`, and `:name` placeholders with JSON values; output is for debugging only
- CREATE TABLE → Types for common scalar columns in TypeScript or Go
- SQL Syntax Checker for parser-level checks against PostgreSQL, MySQL, or SQL Server
- SQL IN Builder for UUIDs, text, or numbers, with input separators, duplicate removal, and `IN` / `NOT IN`; the existing `/formatters/sql-in` link remains valid
- JSON / CSV → INSERT with schema/table naming, identifier and literal escaping, `NULL` handling, and batches of 1–1000 rows
- Copy or download generated SQL as a `.sql` file; all processing stays in the browser and no queries are executed

CSV requires a header and preserves values as text, including leading zeros. Empty fields can optionally become `NULL`. JSON requires a flat array of objects; missing fields become `NULL`, and large integers should be supplied as strings. The formatter does not support stored procedures or custom delimiters.

### Text tools

- Remove Spaces
- Make One Line, with a custom separator
- Text Decoration: case transforms (camelCase, PascalCase, snake_case, kebab-case split on word, case, acronym, and digit boundaries; Title Case keeps punctuation and line breaks) plus prefix and suffix wrapping
- Markdown: line-by-line bold and italic transforms that skip code blocks, horizontal rules, and tables, with a rendered GitHub-flavored Markdown preview
- Split Text and Join Text
- README Builder: compose a structured README from templates and a section library, with a GitHub-flavored preview, GitHub-compatible table-of-contents anchors, Shields.io badges, Markdown import/export, and local-only drafts (browser storage, not sent anywhere)

### Encode / Decode

- Base64 Encode / Decode
- URL Encode / Decode
- HTML Encode / Decode
- JWT Decoder, with formatted header/payload inspection, expiry status, local HS256/HS384/HS512 signature verification, and an HMAC JWT encoder (verification only shows the token was signed with the supplied secret; it does not prove the issuer or claims are trustworthy)

### Generators

- UUID v4, generated in batches of 1, 5, 10, or a custom amount up to 200
- Random String, with configurable count, length, character sets, uniqueness, prefix/suffix, and separators
- Strong Password Generator with cryptographically secure Random, Memorable, and PIN modes; strength/entropy feedback; character exclusions; and no local password storage
- QR Code generator with frames, body and eye shapes, Simple Icons or uploaded logos, error-correction levels, size/color controls, live preview, and PNG download
- Barcode generator (Code 128, Code 39, EAN-13, EAN-8, and UPC-A), with SVG download

### Converters

- Unix Timestamp ↔ ISO date/time for second or millisecond timestamps, with browser-local timezone by default and searchable timezone selection
- JSON → YAML, with copy and YAML-file download
- JSON → CSV for arrays of objects, with copy and CSV-file download
- JSON → Go Struct and JSON → TypeScript type generation
- JSON ↔ XML conversion; XML → JSON keeps attributes as `@attributes` and leaf text as `#text`
- Number Base Converter for signed binary, octal, decimal, and hexadecimal values
- Letters ↔ Numbers for A1Z26, reverse alphabet, printable ASCII, and Roman numeral mappings
- Color Converter for HEX (with or without `#`), RGB, and HSL formats, plus a palette builder that extracts named `#RGB` / `#RRGGBB` colors and 6-digit codes without `#` from pasted text (common words such as add or facade are ignored) and lets you add, edit, reorder by dragging, and copy up to 20 colors
- Date Formatter for common date-time formats and time zones
- Roman Numeral Date Converter for Gregorian `YYYY-MM-DD` / `DD/MM/YYYY` dates and `DD/MM/YYYY` Roman numeral dates
- Thai Karaoke Converter for Thai text to karaoke-style Latin readings (Standard RTGS or an easier Casual style, without tone marks), with letter case, syllable and word separators, per-word reading edits, copy, and `.txt` download; words outside the built-in dictionary are flagged for review

### Image tools

- Image Resize & Convert for PNG, JPEG, and WebP: export one uploaded image at multiple pixel or percentage sizes, or convert it between formats, processed sequentially in the browser, with an individual download for every result. New images reset resize settings; entering pixel mode starts at the original image size, and Keep aspect ratio derives height from width
- Favicon Generator: create a `favicon.ico` containing 16, 32, and 48 px icons from a PNG, JPEG, or WebP image
- Image Crop with freeform and preset aspect ratios, exact crop size in pixels, output-size presets (social, screen/video, avatar/icon, print) or a custom output size, 90° rotation (the crop turns with the image), screen-oriented horizontal/vertical flips, free straightening up to ±45°, a rule-of-thirds grid, a live preview, and a full-size preview dialog; PNG/JPEG/WebP and similar up to 20 MiB and 10,000 px per side
- Remove Background using an in-browser AI model, for PNG, JPEG, or WebP up to 20 MiB and 10,000 px per side, with edge refinement (edge detail, softness, shift edge, feather, despill), a Restore/Erase brush with hardness, undo/redo, zoom and pan, and full-resolution PNG export
- Screenshot Beautifier: compose a PNG/JPEG/WebP screenshot with a solid or gradient background, padding, radius, shadow, canvas-size preset, generic browser/device frame chrome, and perspective tilt, then export PNG/JPG at up to 2x resolution or copy the result to the clipboard
- Karaoke Image Maker: place Thai lines and their karaoke readings (generated or typed, or sent from the Thai Karaoke Converter) on a PNG/JPEG/WebP image with Sarabun Bold, size, color, stroke, shadow, opacity, position, alignment, line spacing, and a background overlay; drag the text anywhere, color reading syllables (alternating palette or per-syllable highlights), apply style, color, and size presets or save your own (style only, in IndexedDB), and undo/redo with keyboard shortcuts; choose an aspect ratio (center crop) and export size, then export PNG/JPG or copy the image. A generated sample background is available for trying it out. Precise cropping and resizing go through Image Crop and the other image tools via Send to
- Send to: pass a result from Remove Background, Image Crop, Image Resize, or Screenshot Beautifier to another image tool in a new tab (for example Remove Background → Crop → Resize) as a lossless PNG, kept only in memory (the original tab must stay open until the new one loads); Favicon Generator can receive images. Resize warns when a transparent image would be exported as JPEG
- Paste images: every image tool loads an image pasted with Ctrl/Cmd+V (outside text fields) and warns when the clipboard holds no image

### Screen Simulator

One tool with tabs and a preview from 480p to 8K; full screen keeps the display awake (Screen Wake Lock) and hides an idle cursor.

- Colors: solid colors (presets, picker, HEX/RGB input), a black-to-white gray slider, and color-temperature lighting from 1500 K to 8500 K
- Screen Pranks, with a clear on-page prank notice: hacker typing with your own code, syntax highlighting, and IDE-style or custom color themes, a movie-style hacker dashboard, broken screen, Windows 10/11/XP blue screens, fake Teams/Meet/Zoom/Discord calls (your name and members, a custom Meet name, and your own avatar color or a photo that stays in the browser), and fake system updates with timed or fixed progress
- Screensavers: bouncing DVD, flip clock, countdown, and stopwatch with laps (FlipClock.js cards in light or dark themes), quotes in English or Thai, no signal, Matrix rain mixing English, Thai, Chinese, Japanese, Korean, Portuguese, and Russian characters, and an on-screen QR code with a caption
- White Noise: white, pink, or brown noise with volume, a stop timer, and animated TV static

### Game Toolkit

- Minecraft Crafting Calculator (Java Edition 1.21.11 or 1.20.6): search items with icons, add several items with amounts, and get the merged raw-material list (with stack counts), crafts needed, leftovers, a Recipes view that shows each step as its 3×3 crafting table, furnace, stonecutter, or smithing layout in crafting order, an expandable crafting tree, an interactive dependency graph (zoom, pan, collapse branches, highlight paths), and a material-flow (Sankey) diagram, with PNG/SVG export and a copyable material list. Covers crafting-table, furnace/blast furnace/smoker/campfire, stonecutter, and smithing recipes; choose a recipe when an item has several, pick alternative ingredients (such as the wood type), and subtract items you already own
- Minecraft Tick Calculator: convert game ticks ↔ seconds ↔ minutes as you type (20 ticks per second), with redstone ticks (2 game ticks each) and reference tables for 1–100 ticks and 1 second–20 minutes (one Minecraft day = 24,000 ticks)

## MindsKit Journal

`/journal` publishes announcements, new tools, development progress, and the stories behind MindsKit, with a featured article, category and tag filters, search, and share links. Articles have a reading progress bar, a table of contents with linkable sections, copyable code blocks, captioned figures, and a self-hosted Source Serif 4 body font; Home shows the latest article. Articles are Markdown files with YAML frontmatter in `src/content/journal/`; cover images live in `public/journal/<slug>/`. See `CONTEXT.md` for the frontmatter fields.

## Themes

Choose the system theme or one of six built-in themes. Light themes appear first in the picker:

- Pearl Light, Mint Frost, Amber Dawn
- Midnight Violet, Aurora Blue, Cyber Rose

The shared app shell layers the transparent [background artwork](src/assets/bg.png) at the bottom of the viewport behind the interface. It preserves the artwork's aspect ratio and adapts to every theme without affecting editor or card readability.

## Privacy

All processing happens in the browser. Pasted text and generated values are not sent to a server or third-party API; the only external request is README Builder's badge preview, which loads badge images from img.shields.io. Saving input locally is optional and off by default; generated passwords are never saved locally.

## Tech stack

- [Vite](https://vite.dev/)
- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) and [Radix UI](https://www.radix-ui.com/)
- [React Router](https://reactrouter.com/)
- [CodeMirror](https://codemirror.net/) for JSON, XML, Markdown, and TypeScript editing
- [sql-formatter](https://github.com/sql-formatter-org/sql-formatter) for dialect-aware SQL formatting
- [react-markdown](https://github.com/remarkjs/react-markdown) for Markdown previews
- [qrcode](https://github.com/soldair/node-qrcode), [JsBarcode](https://github.com/lindell/JsBarcode), and [yaml](https://github.com/eemeli/yaml) for client-side generators and conversions
- [remark-gfm](https://github.com/remarkjs/remark-gfm) for GitHub-flavored Markdown previews
- [Motion](https://motion.dev/), [AutoAnimate](https://auto-animate.formkit.com/), and [dnd kit](https://dndkit.com/) for animations and drag-to-reorder
- [FlipClock.js](https://flipclockjs.com/) for Screen Simulator flip cards
- [React Flow](https://reactflow.dev/) (`@xyflow/react`) and [d3-sankey](https://github.com/d3/d3-sankey) for the Minecraft crafting graph and flow diagram
- [minecraft-data](https://github.com/PrismarineJS/minecraft-data), [minecraft-assets](https://github.com/PrismarineJS/minecraft-assets), and [misode/mcmeta](https://github.com/misode/mcmeta) as build-time sources for Minecraft items, textures, recipes, and tags
- [linkedom](https://github.com/WebReflection/linkedom) as a test-only `DOMParser` for XML tests in Node

## Getting started

### Prerequisites

- Node.js 20 or newer
- [pnpm](https://pnpm.io/)

### Install and run

```bash
git clone https://github.com/namchokGithub/mheemindskit.git
cd mheemindskit
pnpm install
pnpm dev
```

The development server opens at [http://localhost:5173](http://localhost:5173).

### Quality checks

```bash
pnpm lint
pnpm build
pnpm test:sql # Node test runner for tests/*.test.ts (SQL, converters, text, image, README, palette, and more); requires Node.js 22.18+ or 24+
```

### Deployment

MindsKit is a static single-page application. Deploy it to a static host such as Cloudflare Pages with:

- Build command: `pnpm build`
- Output directory: `dist`
- SPA redirects: `public/_redirects`

## License

[MIT](LICENSE)

---

© _2026 Namchok Singhachai_. MindsKit is released under the MIT License.
