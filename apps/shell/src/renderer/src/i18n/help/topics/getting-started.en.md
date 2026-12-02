# Quick start: the interface and the basics

GenOffice is an office suite that runs on your own computer. You use several editors inside one window and one row of tabs. The editors that make documents are AI Docs, AI Sheets, AI Slides, AI PDF, AI Markdown (plain text files too), AI HTML, AI HWP and Mind map. There are also AI Photo, AI Illustration, AI Drawing and AI Design for pictures and drawings, and you can open EPUB e-books too. Each editor opens and saves files in its own format, for example .docx, .xlsx, .pptx, .pdf, .md, .html, .hwp/.hwpx and .xmind. Editing documents needs no internet connection; only the AI features do.

## Interface overview

The window has three parts.

- **Tab strip (top)**: every open file gets a tab. The leftmost Home tab is always there and cannot be closed; the other tabs are the documents you opened. Double-click a tab to rename its file in place.
- **Content area**: where the editor of the selected tab (or Home) is shown.
- **Menu**: on macOS it is in the menu bar at the top of the screen. On Windows and Linux, press the **Menu (☰)** button at the left of the tab strip. The File, Edit and View menus change to match the editor of the current tab.

## Creating a document

Use any of these.

- Click an app such as AI Docs, AI Sheets or AI Slides in the **New** card on Home. To start from a mind map, type a topic in the **Start** card at the top of Home and press **Start a map**. How to send a mind map to a report or a deck is in [Getting started with Hanpan](help://hanpan).
- Choose from **File ▸ New** in the menu: AI Docs (⌘N/Ctrl+N), AI Sheets, AI Slides, AI Markdown, AI HTML, Mind Map, AI HWP, AI Photo, AI Illustration, AI Drawing and AI PDF.
- Drag a file onto the window. If GenOffice is set as the default app, double-clicking a file in your file manager opens it too.

A new document opens untitled. The file on disk is created at the first save.

## Opening files

- **File ▸ Open…** (⌘O/Ctrl+O) in the menu opens a file picker. It opens Word (.docx/.doc/.odt), Excel (.xlsx/.xlsm/.xls/.csv/.tsv), PowerPoint (.pptx/.ppt), .pdf, .md/.txt/.json, .html, .hwp/.hwpx, .xmind, .epub, photo and illustration files, and drawing files.
- Click a file in Home's **Recent** list.
- The `ieumoffice <file>` command in a terminal opens files too.

## ODT documents

.odt files (OpenDocument text, the format Hancom Office, LibreOffice and others save) open in an AI Docs tab. You can open an .odt from every place a .docx opens. A new document is still made as a .docx.

- **Works as usual**: editing text, character and paragraph formatting, tables (insert and delete rows and columns, merge and split cells), pictures, headers and footers, footnotes and endnotes, page setup and sections, bullets and numbering, heading styles, links, find and replace, spelling, printing, PDF and HTML export, and AI editing.
- **Turned off in ODT**: comments, track changes, compare, watermark, ink, table of contents, inserting equations, shapes, text boxes or charts, columns, citations and bibliography, captions and cross-references, page color, password and editing restrictions, read-only recommendation, theme fonts and colors, mirrored margins. Their buttons cannot be pressed. Save as .docx to use them.
- **Kept as they were**: equations, charts and drawings from the original show as locked pictures you can delete but not edit, and locked table cells stay locked. Parts you do not touch are saved back unchanged. A password-protected ODT does not open; remove the password first.
- **Save As** offers .docx and .odt. Before switching format it shows what changes or is dropped, and after saving it reopens the tab on the new file. AI Markdown and AI HTML can also **Export as ODT…**.

## The save model

- **Manual save**: press ⌘S/Ctrl+S, or choose File ▸ Save / Save As…. The first save asks for a location and a name.
- **AutoSave** follows the AutoSave switch in each editor, and its default comes from **Auto-save all documents** in Settings. A PDF you only read is never quietly saved again. A new document with no file yet starts autosaving after its first save.
- Closing a tab with unsaved changes first asks whether to save, not save, or cancel.
- Files are always written to a temporary file first and then renamed, so a power cut during a save cannot leave a half-written file.

## Common shortcuts

| Action           | macOS | Windows / Linux |
| ---------------- | ----- | --------------- |
| New document     | ⌘N    | Ctrl+N          |
| Open             | ⌘O    | Ctrl+O          |
| Save             | ⌘S    | Ctrl+S          |
| Close tab        | ⌘W    | Ctrl+W          |
| Open this manual | F1    | F1              |
| Fold the ribbon  | ⌥⌘R   | Ctrl+F1         |

**Folding the ribbon** works in every editor. The row of tab names stays, and only the band of command buttons below it hides. While the ribbon is folded no tab is selected, and pressing any tab brings the band back. Double-clicking a tab also folds and unfolds it. Whether you left it folded or open is remembered per editor. AI Docs has a middle step too: **⌥⌘K** / Ctrl+Alt+K shrinks the band to icons only, and that is remembered as well.

Shortcuts used inside an editor (format painter, find and replace, table work and so on) are explained in each editor's chapter. AI Docs also has a keyboard shortcuts window where you can look up all of its shortcuts (**⌘/** / Ctrl+/, see the AI Docs chapter).

## The Option+Command chords

On macOS, Word uses Option+Command chords for commands that deal with the structure of a document, such as headings and footnotes. GenOffice uses them the same way. AI Docs uses most of them, and AI Sheets uses two so that it works exactly like Excel. One chord works in every editor.

**AI Docs**

| Chord (macOS)   | What it does       | Windows / Linux    |
| --------------- | ------------------ | ------------------ |
| ⌥⌘1 / ⌥⌘2 / ⌥⌘3 | Heading 1 / 2 / 3  | Ctrl+Alt+1 / 2 / 3 |
| ⌥⌘0             | Normal (body text) | Ctrl+Alt+0         |
| ⌥⌘M             | Paragraph          | Ctrl+Alt+M         |
| ⌥⌘A             | New comment        | Ctrl+Alt+A         |
| ⌥⌘F             | Insert footnote    | Ctrl+Alt+F         |
| ⌥⌘E             | Insert endnote     | Ctrl+Alt+D         |
| ⌥⌘G             | Go To              | Ctrl+G             |

Two of these use different keys on Windows, for the same reason Word splits them. First, **macOS owns ⌥⌘D**: it shows and hides the Dock. So Insert endnote is ⌥⌘E on the Mac and Ctrl+Alt+D on other systems. Second, **Go To** drops the Alt on Windows and is just Ctrl+G, while the Mac chord includes Option as ⌥⌘G.

**AI Sheets**, while the grid (the cells) has focus

| Chord (macOS) | What it does    | Windows / Linux |
| ------------- | --------------- | --------------- |
| ⌥⌘0           | Outside borders | Ctrl+Shift+7    |
| ⌥⌘−           | No border       | Ctrl+Shift+−    |

The Windows keys are not a copy of the Mac keys. In Excel for Mac, ⌘⇧7 and ⌥⌘0 **both** add an outside border, and AI Sheets accepts both on the Mac. On Windows only the Ctrl+Shift key it already had is used, and there is no Option chord.

Keep in mind that **⌥⌘0 is the Normal style in AI Docs and Outside borders in AI Sheets**. The two never appear in the same editor, so they do not clash in practice. But ⌥⌘0 is already taken and cannot be used as a shortcut for the whole app.

**Every editor**: **⌥⌘R / Ctrl+F1** folds the ribbon, as described above.

On macOS, GenOffice does not use ⌥⌘D for now. It is kept free for a future command.

## Where to go next

- Where your files are: [The Home screen](help://home-screen).
- Handling many open files: [Tabs and window management](help://tabs-and-windows).
- Handing work to the AI: [The AI assistant panel](help://ai-panel).
- Connecting an AI first: [Subscription connection](help://subscription).
- Language, theme, default apps: [Settings, language, theme and MCP integrations](help://settings-integrations).
