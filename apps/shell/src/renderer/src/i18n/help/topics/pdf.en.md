# AI PDF: reading, annotating and redacting

AI PDF has five ribbon tabs: **Home / Annotate / Edit / Pages / View**. A document that is not password-protected also gets a **Fill Form** tab and a **Form Design** tab. It does more than read: you can change a PDF and save it. You can edit its text, remove content that must not be seen (redaction), sign it and fill in forms.

## Reading and navigation

- Left sidebar: **Thumbnails** (small pictures of the pages; click one to go to that page, and the part now on screen is highlighted) or **Outline** (the bookmarks; shown only when the document has them).
- Zoom: change it in the zoom box at the bottom right. Ctrl+mouse wheel also changes it one step at a time.
- Rotation: on the Pages tab, **Rotate left** and **Rotate right** turn one page, and **Rotate all** turns every page. Rotations are written into the file when you save.
- Search: press Ctrl+F to find text in the whole document. Every match is highlighted.
- Password-protected PDFs: a small separate window asks for the password when you open one. The password is used only while the file is open this time, and a password-protected document opens view-only.
- View tab: **Two pages** shows the pages side by side in pairs, and **Single page** in the same place goes back to one page at a time. **Night mode** inverts the page colors to show light text on a dark background. Both change only the screen; the file stays as it is.

## AI buttons on the Home tab

The Home tab starts with six AI buttons: **AI Assistant / AI Summarize / AI Key Points / AI page reading / Translate Document / AI highlights**.

- **AI Assistant** opens and closes the AI panel on the right.
- **AI Summarize** and **AI Key Points** send a request in the AI panel as soon as you press them. If you have selected text, they work on the selection only; with no selection, on the whole document. **AI Summarize** summarizes the main content, and **AI Key Points** lists the key points. If the AI is still writing another answer, the request waits in the message box.
- **AI page reading**, **Translate Document** and **AI highlights** are explained in their own chapters below. All three first show how much will be sent and to which AI, and send nothing until you press **Start**.

## AI page reading

The AI reads pages whose text cannot be read properly, such as scanned pages, from their page images and keeps the result on this PC. The kept text is used for Markdown and EPUB conversion, in the AI panel and by search.

1. On the Home tab, click **AI page reading** ▸ **Read pages with AI…**.
2. Check the pages already chosen for you: scanned pages, pages whose text cannot be read properly and pages whose footnotes could not be linked.
3. For pages with tables or formulas, type them into **Add pages**, for example 3, 7-9, and click **Add**.
4. Click **Next**. The confirmation shows the number of AI calls (one per page), the AI used and how many pages were already read and are not sent. On a connection billed by usage, it also says that it will charge.
5. Click **Start**. If you press **Stop** partway, the pages read so far are kept and you can continue later.

- It cannot start with an AI or model that cannot read images. Then choose an AI that reads images in Settings.
- **Delete this document's stored AI results…** in the same menu deletes every AI result kept for this document (AI readings, translations, passage cards, highlight suggestions and the overview). This cannot be undone.

## Translate Document

Home ▸ **Translate Document** translates the whole document with AI and saves it as a PDF, Markdown or EPUB file.

1. On the Home tab, click **Translate Document**.
2. Choose **Translate into** and the **Pages** (**All pages** or **Only these pages**).
3. Under **Save as (one or more)**, choose one or more formats: **Translated PDF**, **Translated Markdown**, **Translated EPUB**, or **Store only (no file)**, which keeps the translation without writing a file.
4. To keep the original and the translation together, turn on **Bilingual**. Markdown and EPUB put each translation after its source paragraph; the PDF puts each translated page beside its source page.
5. Click **Next**. In the confirmation, check the number of AI calls, the AI used and how much was already translated and is not sent again.
6. Click **Start translating**. A window first asks where to save each format, and then the translation starts. At the end a report shows how much was translated, what was left in the original language and the files saved.

- The translation is kept on this PC, so a stopped translation can be continued later or saved again in another format.
- An encrypted document cannot get a translated PDF; only Markdown and EPUB work. For scanned pages, run **AI page reading** first and then translate.

## Text selection and markup (Annotate)

Try it on any paragraph.

1. **Drag the mouse across a sentence** and let go. An annotation bar appears above it.

![The annotation bar after selecting text](img/pdf-highlight.png)

2. Click **Highlight** (the yellow square opens a color palette), **Underline** or **Strikethrough**. **Ask AI** passes the selected text and your question to the AI panel.
3. To remove a markup, drag-select the same passage again and click the button that is on in the bar once more (each click turns it on or off). You can also select the markup and press Delete.

Reference:

- Dragging over text brings up the bar: **Highlight / Underline / Strikethrough / Copy / Ask AI**.
- Colors come from the palette. **Applying the same markup again to a range that already has it removes it** (it switches on and off).
- Markups already saved in the file can be selected and deleted too (⋯ menu or the Delete key).
- **Note**: while a drawing tool is on, you cannot select text. A tool turns itself off each time you place one shape, so after that you can select text again.

## Drawing tools (Annotate)

There are six tools: **Draw, Rectangle, Ellipse, Arrow, Note**, and **Redact area** on the Annotate tab.

- A tool turns on when you click it and **turns itself off once you place one shape** (click the tool again to keep drawing). Clicking a tool that is on also turns it off.
- Draw uses the set line width. Rectangles, ellipses and arrows are dragged out with the mouse. Colors come from the **Color** palette.
- A placed shape can be selected and deleted or dragged to move it, and rectangles and ellipses can be resized.
- **Redaction, step by step** (removing one line of text):

  1. Annotate tab ▸ click **Redact area**. The tool turns on.
  2. **Drag a box over the content to remove**. The area is covered with a hatched mark, and **Clear marks** and **Apply redactions** buttons appear in the toolbar.

  3. Click **Apply redactions** and confirm. A working copy opens in which the covered text and images are really deleted (not just covered). This deletion cannot be undone. The original document stays as it was.

  Drew it wrong? **Clear marks** removes all current marks so you can draw again.

## Notes and comment threads

- The **Note** tool puts a pin on the page and opens a margin card for that text (the author name can be changed). Confirming saves it as a standard PDF note that other PDF programs show too.
- Click a pin to open the comments. You can **Reply** (replies continue in one flat list, without indents), **Edit** your own comment, and delete one comment or the whole thread.
- Text you are still editing is kept until you save. Saving writes the new text back into the same note in the file, so the order of the replies stays intact.
- Annotate tab ▸ **AI Review Summary**: the AI reads every note and annotation in the document and summarizes, page by page, who raised what and what has been resolved or is still open. At the end it lists the items you need to decide. It does not change the document.
- Annotate tab ▸ **AI Process Notes**: the AI goes through the notes one by one, changes the part each note points to as requested, and replies to each note with what it did. For a note whose meaning is unclear, it replies with a question instead of guessing. At the end it summarizes the result.

## Editing PDF content (Edit)

- **Edit text**: click text on the page to edit it one block at a time (it uses the PDF engine pdfium and matches the original font as closely as it can).
- **Insert text**: place searchable text on the page in the font, size and color you choose.
- **Insert image** places a picture you pick on the page, and **Edit images** moves, resizes, rotates, crops or removes the background of an image.
- **Link**: turn the tool on and drag a box on the page, and the **Add Link** window opens. Type a **Web address**, or a page number in this document. The link is written into the file when you save, and clicking that spot in the saved PDF opens the web address or goes to the page.
- **Watermark**: opens the **Watermark & header/footer** window. On the **Watermark** side, set the text (for example CONFIDENTIAL, DRAFT), angle, opacity, size and color. On the **Header & footer** side, type the text for the left, center and right of the header and footer. You can use `{page}` (current page) and `{total}` (total pages) in the text, and set **Show page number centered in footer** and **Start at**. What you add goes on every page and is written into the file when you save. Click that watermark or header on a page to select it, and you can delete it.
- Forms: when you open a PDF with fillable fields (AcroForm fields), the bar "This PDF has fields you can fill in." appears. Its **Fill form** button takes you to the tab of the same name. Type into the fields directly; the values are written into the file when you save.

## Fill Form and Form Design

A document that is not password-protected has a **Fill Form** tab and a **Form Design** tab on the ribbon. Use the first to fill in a form and the second to make new fields to fill in.

- **AI Fill Form** (Fill Form tab): the AI finds the form fields and blanks in this document and lists what needs filling. It fills them with the information you give, asks once for anything missing, and is told not to invent values.
- **Add text** (Fill Form tab): places text on a form that has no fields to fill (a scanned paper form, for example). Type the text, then click the page to place it.
- **Check** and **Cross** (Fill Form tab): place a check mark or an X mark where you click the page. Select a placed mark to move or resize it.
- **Previous field** and **Next field** (Fill Form tab, shown only for a PDF with fillable fields): move from field to field in order. **Sign** and **Insert image** on the same tab work here too.
- **Finish filling** (Fill Form tab): if required fields are still empty, it tells you how many.
- On the Form Design tab, pick **Text field**, **Date field**, **Checkbox**, **Radio button**, **Dropdown** or **Signature field**, then click or drag on the page to place the field. Radio buttons placed one after another form one group with the same name.
- With **Keep adding** on, the tool stays on after you place a field (or hold Ctrl while placing). **Auto detect** finds blanks, boxes and the space after "Label:" on every page and makes fields there. Check them and delete the ones you do not want.
- Select several fields with Shift or a drag, then use **Arrange** to align them, even out the spacing or match their sizes. **Delete field** removes the selected fields. Turn on **Preview** to try filling the fields as a reader would; press it again to go back to editing. New fields are written into the PDF when you save.

## Signatures

- **Handwritten signature**: Annotate tab ▸ **Sign** ▸ **Draw** to draw it yourself (or type your name under **Type** to use it as the signature). It can be attached to a signature field of a form.
- **Image signature**: under **Image** in the same window, pick a picture and place it as the signature.
- With **Save signature for reuse** on, it stays in **My signatures** to use again.
- **Certificate sign** (Annotate tab): sign with a certificate from the system certificate store or a certificate file (.p12/.pfx). Turn on **Show the signature on a page** to show a signature stamp on the page, and **Certify the document (restrict later changes)** to block changes after signing. Korean joint certificates (the files in the NPKI folder) cannot be used directly yet; export them as a .pfx/.p12 file first.
- A signature is always written to a **new file** (**Sign and save as…**; it is added to the end of the existing file, so earlier signatures stay valid). The signed copy opens in its place. A signature covers the file as saved on disk, so save first.
- A signed PDF shows its signature status in a bar above the document. **View signatures** shows, for each signature, whether it is valid, how much of the document it covers and its certificate chain. Whether a certificate was revoked (CRL/OCSP) is not checked.

## Page operations (Pages)

- **Rotate / Delete page / reorder**: drag the thumbnails to change the order. Deleting a page asks for confirmation.
- **Import pages**: brings pages from another PDF into this document. **Insert blank page** adds one empty page.
- **Replace pages** replaces a page range with pages from another PDF. **Crop pages** trims the edges, and you can also choose **Apply to all pages**.
- **Page size** fits every page to one chosen paper size. **Reverse order** turns the page order around from first to last.
- **Extract page**: exports the chosen pages as a new PDF (type a range such as 1-3,5 in the **Extract Pages as PDF** window).
- **Splitting** comes in two kinds. **Split into files** splits into several files every set number of pages, and **Cut up pages** cuts one page into several smaller pages (for example, a scan with two pages on one sheet).
- **Merging** also comes in two kinds. **Merge PDF** appends other PDFs at the end, and **Merge pages** places several pages on one sheet. The file sizes are added up before anything is read, and **a total over 1 GiB** is refused with an easy-to-read error (so memory use does not get out of hand).
- **PDF tools** (menu): starts **Remove blank pages, Pad for two-sided printing, Add a background, Remove annotations, Save as text, Make smaller, Add password, Remove password, Repair file** right away on the PDF you have open. Choosing one opens the [PDF tools](help://pdf-tools) window on that tool, and unsaved edits are saved first.
- Page-level changes are written into the file the next time you save. **Save As** leaves the original as it is.

## Export and print

- Choose **Export as Word… / Export as PowerPoint… / Export as Excel…** in the File menu, or **PDF to Word / PDF to PPT / PDF to Excel** under **PDF Converter** on the Home tab. All of them run on this PC and upload nothing. In the .pptx each page becomes one slide, and in the .xlsx each page becomes one worksheet. Each one asks where to save.
- **PDF to Markdown / PDF to EPUB** (under **PDF Converter** on the Home tab, or **Export as Markdown… / Export as EPUB…** in the File menu) open a conversion window. Choose the **Pages** and where to **Save to**, then click **Convert**. For EPUB, fill in the **Title** (required), **Author** and **Language**, and you can choose **Use the first page as the cover** and **Start each original page on a new screen**. Only when you press **Fill with AI** is the text of the first pages sent to the AI once, to suggest the title, author and language.
- Pages whose text cannot be read (scanned pages, for example) go in as pictures. Run **AI page reading** first and they become text. When a Markdown conversion ends, choose **Open in Markdown** or **Open folder**.
- **Export images** (Home tab): **Whole pages** saves every page as its own PNG picture, and **Only the pictures in the pages** saves the pictures inside the pages as PNG files at their original resolution. Both first open a window to choose the folder. **Export as images (PNG)…** in the File menu is the same as **Whole pages**.
- **Properties** (Home tab): in the **Document properties** window, change the title, author, subject and keywords, and see the file name, number of pages, size, PDF version, producer, created date and modified date. Changed values are written into the file the next time you save. A password-protected document can only be viewed here.
- **Print**: prints in the current page order and rotation. You can choose the range among **All pages / Current page / Custom range** (for example 1,3,5-8).

## Saving

- A normal save and autosave write annotations and edits back into the file (the file is replaced in one step, so it is not damaged if saving is interrupted). Turn autosave on or off with the **Auto save** switch at the left of the ribbon. When it is on, it saves every 30 seconds and whenever you move away from the window.
- In File ▸ **Save As…**, after you name the new file, you are asked what the copy should do with annotations (highlights, notes, drawings). The default is **Keep annotations (editable in other apps)**. **Bake into pages (visible in every app)** presses the annotations into the pages so they can no longer be edited, and bakes the form fields in too. **Leave annotations out (links and form fields stay)** saves without annotations. Either way, the original file does not change.
- **Redaction goes through its "Apply redactions" step**, which makes a copy and leaves the original untouched, so sensitive content does not stay in the copy.

## Selection bar shortcuts

While the annotation bar is showing over selected text, one key runs an action straight away.

| Key   | Action                                   |
| ----- | ---------------------------------------- |
| H     | Highlight (removes it if already marked) |
| U     | Underline                                |
| S     | Strikethrough                            |
| N     | Add a note at the end of the selection   |
| E     | AI explanation (passage card)            |
| T     | AI translation (passage card)            |
| Enter | Open the Ask AI box                      |

- The keys work the same with a Korean or any other input method switched on. They are ignored while you type in a field or hold Ctrl or Alt.
- In a document that is locked against editing (password-protected), H, U, S and N do nothing and show the reason, as the bar's buttons do.

## Passage cards

Press **E** or **T**, or the **Explain this passage** and **Translate this passage** chips in the **Ask AI** box, and the AI's answer appears in a small card beside the selection. Cards are kept, so they are still there when you reopen the document, and you can copy them. Asking about the same passage again opens the existing card instead of sending anything to the AI.

- **Keep as note** makes a note at that spot. Its first line says "AI explanation" or "AI translation", and the author is your PC account name. It goes into the file when you save the PDF; until then the card shows "Waiting for save".
- **Ask more in the AI panel** hands the passage and the answer to the AI panel (without sending them). **Add to note** puts them at the end of this PDF's note.
- Only **Regenerate** sends the passage to the AI again.
- **Delete** removes the stored card only. A note you already kept stays.
- A faint dotted line marks each passage that has a card; click it to reopen the card. The line is on screen only and is never saved or printed. Switch it on and off with View tab ▸ **Passage marks**.

## Annotation overview

- View tab ▸ **Annotations** lists, in the left sidebar, this document's highlights, underlines, strikethroughs, notes and drawings, markups not saved yet, and passage cards. Markups such as highlights also show the text under them.
- Filter by kind, color, page range or text, and sort by **Page order** or **Creation order**.
- Click an item to go there with a short flash. A note opens its margin comments; a card opens the card.
- The panel menu's **Copy as Markdown**, **Open as Markdown document** and **Open as Word document** use the list as currently filtered. No AI is involved. New documents can only be made from a PDF opened inside GenOffice.

## Translation side by side

- Turn on View tab ▸ **Translation side by side** and a translation column appears to the right of every page, scrolling with it. Turning it on sends nothing to the AI. A document you already translated with **Translate Document** on the Home tab shows its translation at once; paragraphs without one appear as dimmed source text.
- **Translate this page** (or **Translate the rest** when part of the page is done) sends that page with one press while you use a subscription; the name of the AI it goes to is shown beside the button. On a connection billed by usage, the first press in a tab asks "‹AI name› will charge for this · Translate / Cancel" first.
- Double-click a translated paragraph to edit it. Edited paragraphs are stored as plain text and are used as they are in translated PDF, Markdown and EPUB files. **Translate again** on a paragraph sends only that paragraph, and asks first if a person edited it.
- Hovering a translated paragraph outlines its place in the source page. The column's width and text size can be changed. **Translate all pages…** opens the **Translate Document** window, whose **Store only (no file)** format keeps the translation without writing a file.

## AI highlights

- Under Home tab ▸ **AI highlights**, pick a category set (Research & reports, Contracts & terms, Textbooks & manuals, or Your own) and the pages. Nothing is sent until you check the estimated number of calls and the AI it goes to and press **Start**.
- The sentences the AI picks are previewed as translucent colored boxes on the page. The preview is never saved in the file; switch it on and off with View tab ▸ **Highlight preview**.
- In the **Annotations** panel, **Accept** or **Dismiss** suggestions one by one, or use **Accept all** for a category. A sentence that could not be found in the page text cannot be accepted.
- An accepted suggestion becomes a highlight in its category's color, and the category name is saved as the annotation's subject, so other PDF viewers show it in their annotation lists. It goes into the file when you save the PDF.
- AI highlights cannot start in a document locked against editing. Sentences the AI made up that are not in the text blocks are dropped, and at the end it tells you how many were received and dropped.

## Document overview and paragraph citations

- At the top of the AI panel, **Document overview** ▸ **Create overview** makes a three-line summary, a summary and key terms (with their meaning and the page where each first appears). A long document is summarized in parts, so you confirm the estimated number of calls first.
- The overview is kept and is there when you reopen the document; only **Regenerate** sends again. Click a term to find it in the document; each section has copy and **Add to note**.
- When the conversation is empty, the AI panel offers three suggested questions. Clicking one sends it once.
- Clicking a page link (p.N) the AI gives as evidence goes to that page and highlights the quoted sentence for two seconds. If the sentence cannot be found, it only goes to the page.

## A note for each PDF

- The first time you press **Open note** (View tab or the **Annotations** panel), a save window opens. The default place is the PDF's folder and the default name is "PDF name note.md". After that, the note opens straight away in an AI Markdown tab.
- If you pick a file that already exists, Windows may ask whether to replace it, but the file is not overwritten: it is linked as the note as it is.
- **Add to note** (on cards, panel items and the document overview) puts a quote and a page link at the end of the document in the note tab and leaves it unsaved; you save it in the note tab yourself. The link opens the PDF at that page in other programs such as a browser.
- A PDF that was never saved shows "Save the PDF first". Notes only work for PDFs opened inside GenOffice.
