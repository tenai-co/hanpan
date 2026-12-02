# AI Docs: word processing

AI Docs is the word processor. It opens and saves .docx files, and the pages you see on screen are the pages that print.

## The ribbon

The tabs are **Home / Insert / Draw / Design / Layout / References / Mailings / Review / View** (on Windows a **File** tab comes first). More tabs appear for what you select: **Table Design** and **Table Layout** for a table, **Picture Format** for a picture, **Shape Format** for a shape, and **Header & Footer** while you edit a header or footer. The ribbon can switch to **Compact Ribbon (icons only)** (Ctrl+Alt+K on Windows, ⌥⌘K on macOS), which drops the labels and keeps the icons. Your choice is kept for next time.

- **Home**: the AI buttons at the front, clipboard, font (with East Asian sizes and emphasis marks), **Clear All Formatting** and the **Show/hide formatting marks** button. Paragraph (alignment, indents, line spacing, lists) has **Define New Bullet / Define New Number Format / Multilevel List**, which save your own list styles into the document. Styles (Heading 1-6, Normal, Quote and more, all modifiable) show their full list in the **Styles Pane**. A style can set an East Asian font and a Latin font separately (for example Malgun Gothic for Korean and Times New Roman for English), and the pair survives saving to .docx and reopening.
- **Insert**: page and section breaks; tables (drag across the grid to pick rows × columns, or use **Insert Table…** for an exact size); pictures, shapes, text boxes; **Cover Page** and **Blank Page** from a preset gallery; **Chart**; **Drop Cap**; **WordArt**; fields (date, time, page number, page count, file name); hyperlinks, **Bookmark** and cross-references; comments; header/footer and page numbers; symbols and equations.
  - **Chart** inserts a real chart with its own data (bar, line or pie), not a picture. Open the file in Word and click _Edit Data_, and the numbers behind the chart are there.
- **Draw**: drawing on the page lives in the **Drawing Tools** group. **Select** takes you back to editing text. Next to it are **Pen**, **Highlighter** and **Eraser** (one click or one swipe of the eraser removes the whole stroke). Beside them, **Pen Style** / **Highlighter Style** is one control holding colour swatches and a row of widths, and its name follows the tool that is on. Strokes are stored in the document as an annotation floating above the text, so they survive saving and reopening. **Clear All** in the next group removes them all.
- **Design**: themes (fonts and colours), theme colours, theme fonts, page colour, watermark and page borders.
- **Layout**: margins, orientation and paper size, columns, paragraph indents and spacing.
- **References**: table of contents (updatable), footnotes and endnotes, captions, cross-references.

  ![The References tab](img/docs-references.png)

- **Mailings**: **Mail Merge** takes one document as a template and makes one copy per recipient, changing only values such as the name or address (50 invitations, for example). **Start Mail Merge** opens the Mail Merge window. In it, **Select Recipient List…** picks an Excel (.xlsx) or CSV file. The text in the first row (for Excel, the first row of the first sheet) becomes the field names, and each row below it is one recipient (a record). **Insert Merge Field** puts a field (a name, say) at the caret. **Previous** / **Next** step through the records, and you check each one under **Preview results** in the window.
  - Under **Merge output**, **One document per record** writes one .docx per recipient into a folder you pick. The file name takes the value of the field typed in the **File name** box; left empty, it takes the value of the first field. Two records with the same name get -2, -3 added, so neither overwrites the other.
  - **One document for all records** puts every recipient's document into one .docx, each on its own page. **Finish & Merge** asks where to save and writes the file.
- **Review**: **Editor** has the AI proofread the whole document for spelling, grammar and punctuation. There is also AI **Translate**, **Spelling**, comments (**AI Resolve Comments** has the AI work through the open comments one by one), **track changes** (All/Simple markup views, accept/reject), **AI Revision Summary**, word count, **Compare** against another file, and **Protect Document**.
- **View**: five ways to look at the document: **Print Layout**, **Web Layout**, **Outline**, **Read Mode** and **Page Preview**. Then zoom (out, in, 100%, **Page Width**, **One Page**, **Multiple Pages**), **Dark Mode**, **Ruler**, **Gridlines**, **Navigation Pane**, **New Tab**, **Split** and **Switch Tabs**. The shortcut list is not on the View tab: open **Keyboard Shortcuts** (Ctrl+/) from the **Help** menu.
  - **Dark Mode** darkens the page and the canvas around it, never the ribbon. Word also keeps a dark editing surface and a dark window apart this way. The choice is remembered and wins over the app's theme.
  - **Split** opens a second pane below the editing area. Both panes show the same document but scroll independently. Click the × on its edge to close it.

## The navigation pane

**View ▸ Navigation Pane** opens a side pane with three tabs: **Headings** (the document's heading list), **Pages** (one thumbnail per page) and **Results** (search across the whole document). Whether the pane is open is remembered between launches, so a document you read by its headings opens the same way next time.

The **Headings** tab shows the headings as a tree. Right-click a heading to restructure the document, not just to fold and unfold:

- **Collapse / Expand** folds or unfolds everything under that heading. It folds only in the list; the text stays in the document.
- **Collapse All / Expand All** folds or unfolds the whole list at once. On a long report this keeps the list readable at a glance.
- **Show Heading Levels** keeps only the depths you want in the list. Pick _Show Heading 1_, for example, and only the top headings remain, so you can scan them like a table of contents.
- **Promote / Demote** change the heading's level, and the levels of the headings under it change with it, the way a chapter becomes a section.
- **New Heading Before / New Heading After** insert a heading right there, without leaving the pane.
- **Delete** removes the heading _and everything under it_. It deletes the whole chapter, not one line, so this is the one to use with care.
- **Select Heading and Content** selects from the heading to the end of its chapter, so you can edit the chapter as a whole.

## Right-click menu

Right-click in the body and the menu depends on what is under the pointer. The main groups:

- **Clipboard**: cut, copy, paste and **Paste as Plain Text**.
- **Font…, Paragraph…**: open windows to change font and size, bold/italic/underline, alignment/indent/line spacing without going to the ribbon.
- **Synonyms** (AI): the AI panel shows 3-5 better expressions for the selected word and explains how they differ. It does not change the document, so you type in the one you like yourself.
- **Translate** (AI): translates the selection into the language you pick (English, Simplified Chinese, Japanese, Korean, French, German, Spanish and more) through the AI panel, replacing the original with the translation.
- **New Comment**: attaches a comment to the selection.
- **Spelling** (on a word with a red underline): replace with a suggestion, ignore all, add to dictionary, set the proofing language.
- **Hyperlink**: open, edit, copy or remove the hyperlink.
- **Picture**: **View Image**, **Save Image As…**, **Wrap Text** (in line with text, square, top and bottom, behind text, in front of text) and arrangement (stacking order).
- **Fields** (table of contents, page numbers and so on): **Update Field**, **Toggle Field Codes**, **Edit Field…**.
- **Numbering** (inside a list): **Restart at 1**, **Continue Numbering**, **Change List Level**, **Set Numbering Value…**.
- **Table** (cursor inside a table): insert rows/columns, merge/split cells, split table, autofit, cell alignment, **Distribute Rows** / **Distribute Columns**, table properties, the delete menu, select.

## Editing

- Find (Ctrl+F) and replace (Ctrl+H) support match case, whole words and regular expressions (pattern search).
- Format painter, multi-level undo/redo and paste options are available.
- Tables: merge/split cells, insert and delete rows/columns, borders and shading, sort and formulas. Table rows break across pages where they must, and Ctrl+Enter inside a cell starts a new page right there. Print and PDF come out the same way.
- Pictures: text wrapping, crop, compress and the drawing canvas.

## East Asian typography

- Punctuation compression and line-start/line-end breaking rules (kinsoku) match Word. Full-width/half-width conversion works too.
- The font list recognises the Korean, Chinese and Japanese font names common on Windows and macOS.

## AI

- The **AI Assistant** button at the front of the Home tab opens the AI panel at the side. The **AI Summarize**, **AI Polish** and **AI Format** buttons beside it run in one click, and in the panel you can ask freely for rewriting, expanding, translating and more.
- The AI takes a snapshot (a copy of the document at that moment) before every edit. You can roll back from the **Snapshots** list, and the rollback itself can be undone.

## Saving and export

- Saves .docx, rewriting only the paragraphs that changed, so untouched parts stay identical to the original file down to the byte.
- Opens and saves .odt (OpenDocument text) files too. **Save As** lets you pick .docx or .odt. What ODT documents turn off is listed in [Quick start](help://getting-started).
- Exports to PDF with the page breaks you see, and exports each page as a picture file.

## Print

Ctrl+P opens the system print dialog and prints the pages exactly as they look on screen.
