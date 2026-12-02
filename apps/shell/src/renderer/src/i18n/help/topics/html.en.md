# AI HTML

AI HTML opens .html / .htm files. You can look at a page as **Preview** (the page drawn as a browser would) or as **Source** (the raw HTML), and **Split** shows both side by side.

- **Preview**: drawn as a real browser would. Stylesheets and images linked by relative paths are loaded from the file's folder.
- **Editing in the preview**: click an element to select it, double-click to edit its text in place, delete it from the toolbar, and use **Ask AI** on the selected element.
- **Slides**: a page made of several slides gets a **Slides** list down the left of the preview. The thumbnails are drawn by the page itself; click one to show that slide. When an edit reloads the preview, it comes back to the slide you were on, and keys you press while editing a slide's text (such as Space) never turn the slide.
- **Source mode**: edit the raw HTML. Ctrl+F finds text, and **Replace All** saves the rewritten source.
- **Saving**: the file is kept byte for byte (BOM, CRLF and the final newline are preserved). If nothing changed, the file is not written again.
- **Zoom**: Ctrl+mouse wheel or a two-finger pinch changes the preview zoom. Ctrl+Z inside the preview undoes the last edit.
- **Hide from AI**: in source mode, select element contents, an attribute value or a script string, right-click and choose **Hide the selection from AI**, and the AI sees only a placeholder there. The page on screen does not change (details in the AI panel chapter).

## Scripts and device preview

- **Scripts do not run at first**: if a file opened from disk contains scripts (program code that runs inside the page), the preview does not run them. The status bar at the bottom shows "This file's scripts were not run." and a **Run scripts** button.
- Press **Run scripts** only for files you trust. HTML from mail or the web can use scripts to fake what you see. Pressing it reloads the preview with the scripts running. When you open the file again, it opens with scripts not run again. Pages made new in this app or made by the AI run their scripts from the start.
- **Device**: choose **Desktop / Tablet / Phone / Printed page** in the **Device** dropdown at the right of the status bar, and the preview is shown at that screen size. Your choice is remembered for next time.
- With **Printed page**, the page is shown laid out on the sheets it prints on. **Page thumbnails** appear on the left, and the status bar shows the number of pages.

## Starting from an empty page

When you open a document with no content, such as a new web page, the middle of the preview shows "This web page is empty". There are three ways to start.

- **Describe it to AI**: opens the AI panel and puts the cursor in its message box. Describe the page you want and send it, and the AI makes the page. This button alone sends nothing.
- **Start with a heading**: inserts one heading and one paragraph. Just write over them.
- **View HTML source**: goes to the source screen so you can write the HTML yourself.

## The toolbar

Click an element in the preview and a toolbar floats above it.

![The floating toolbar over a selected element](img/html-toolbar.png)

- **File & history**: Save, Save As, Undo, Redo, Find and Replace. Turn on the **Auto save** switch to save every 30 seconds and whenever you move away from the window.
- Switch between **Preview / Split / Source**. **Present** shows the page as a presentation (choose **In this tab**, **Fullscreen** or **New tab**).
- **Formatting**: bold, italic, increase/decrease font size. The **Style panel** for the selected element (color, size, spacing and more).
- **Insert**: heading, paragraph, table, image (from a file or **Image from URL…**), and, under **More**, list, button, section and divider.
- **Image actions** (with an image selected): crop, **Remove Background**, replace image, lock aspect ratio.
- **Element actions** (with an element selected in the preview): delete element, duplicate element, move up/move down.
- **AI buttons**: **AI Assistant** opens the AI panel, where you can ask about the selected element directly. Next to it are the **AI Restyle / AI Theme / AI Summarize** buttons, which send their request in the AI panel as soon as you press them.
- **AI Restyle**: evens out the spacing, alignment, type scale, colors and layout for each screen size across the whole page in one go. It does not change the text or add or remove elements. If the structure has to change, it proposes that first.
- **AI Theme**: choose one of **Minimal / Editorial / Tech / Playful / Dark**, and the AI first proposes a new style that gives the whole page that look. After you confirm, it changes only the styling and leaves the content and the order of the sections as they are.
- **AI Summarize**: summarizes the main content and key points of the document.

## Exporting and printing

These are in the File menu. All of them run on this PC and ask where to save each time.

- **Export as Word…** and **Export as PDF…** make a real .docx or .pdf file.
- **Export as ODT…** makes an .odt (OpenDocument text) file through the same conversion as the Word export. If something changes or is dropped on the way, you see the list first and confirm.
- **Export as Single-File HTML…** makes one .html file with the images inside it. It does not overwrite the file you have open, and it tells you how many images it could not embed.
- **Print…** (Ctrl+P) opens the Windows print window. Choose the printer and the number of copies there. Background colors and background images are printed too.

## Insert skeleton

On an empty page, **Insert ▸ More ▸ Insert skeleton** inserts a minimal document frame that renders in standards mode.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title></title>
  </head>
  <body></body>
</html>
```

Each part is there for a reason, which is why it is inserted by a command rather than typed by hand.

- Without the **doctype** (the `<!DOCTYPE html>` at the top), the preview is drawn the old way (quirks mode), where box sizing and table layout follow rules you do not expect.
- Without the **`lang`** (the document language), a screen reader does not know which language to read the page in, and the browser picks fonts and a spell checker for the wrong language.
- Without the **charset** (the text encoding), non-English text can show up as garbled characters.

The viewport meta tag that sets the mobile screen size is left out on purpose. The page is drawn inside a desktop window, so there is no mobile screen for it to affect.

The `lang` follows the app's display language (the example above is for an English screen). So the frame you insert matches the language your tools are already set to. Change it freely afterwards.

This item can only be clicked while editing and while the document is empty; otherwise it is greyed out. Once there is content, there is no _place_ to insert a frame into.

## Edit equation

Type the equation visually or edit it as LaTeX (a way of writing formulas as text). The source is saved in the HTML, so you can edit it again later.

Click **Insert equation** in the toolbar. Write it the way you like, with **Visual equation input**, templates (**Math keyboard**) or **LaTeX source**, then click **Apply equation**. Click a saved equation in the preview to edit it again. To put it inside a line of text, select a paragraph and turn off **Display on a separate line**. The equation is added at the end of the paragraph.

An expression the equation renderer cannot handle is not lost either. The equation keeps its LaTeX source and the page shows the raw text, so you can open it again and fix it.
