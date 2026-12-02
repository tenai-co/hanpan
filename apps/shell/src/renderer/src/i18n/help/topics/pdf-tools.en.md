# PDF tools

A window for everyday PDF jobs, where you pick the task first. The result is always saved as a new file and the original is not changed. The tools in this window work only on this PC and do not use AI.

## How it works

1. On Home, click the **PDF tools** card. A separate window opens (with a PDF open in AI PDF, you can also open it from the Pages tab ▸ **PDF tools**).
2. Pick a task, choose the files it needs (**Choose PDF**) and its options, and click **Save as new file**.
3. After saving, **Open in a tab** shows the result at once, and **Show in folder** opens the folder the file is in.

## The tools

| Group             | Tools                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Organize pages    | Merge PDF, Split into files, Extract Pages as PDF, Reverse order, Rotate all, Remove blank pages |
| Prepare for print | Pad for two-sided printing, Merge pages, Page size, Cut one page into several                    |
| Decorate          | Add a background                                                                                 |
| Clean up          | Remove annotations                                                                               |
| Convert           | Images to PDF, Save as text                                                                      |
| Size and security | Make smaller, Add password, Remove password, Repair file                                         |
| In the PDF editor | Watermark & header/footer, Crop pages, Export images, PDF Converter, Edit, sign, redact          |

The cards in **In the PDF editor** open the chosen PDF in an AI PDF tab when you click **Open a PDF**. Once it is open, pick that command on the ribbon.

## Good to know

- You cannot save the result over a source file. You cannot save it over a file that is open with unsaved changes either. In both cases, choose another name.
- **Add password** sets the **Password to open**, typed twice, with AES-256. If the password is forgotten, nobody can open the file.
- Turning on **Block printing, copying and changes** asks for one more password, the **Password to lift the block** (the permissions password). It must differ from the password to open. The block is a rule PDF programs are expected to follow, so a program that ignores the rule can still print or copy. **Remove password** removes the block as well.
- A password-protected PDF can be used in the other tools only after you unlock it with **Remove password**. A file whose password you do not know cannot be unlocked.
- **Repair file** collects only the parts that can still be read and writes them into a new file. Lost content cannot be brought back, so open the new file and check that no page is missing.
- **Remove blank pages** only shows candidate blank pages. Only the pages you pick are removed, and a page with even one character is never a candidate.
- **Remove annotations** removes the kinds you pick (Comments; Highlight, underline, strikethrough; Drawings and shapes; Stamps; Links; Other annotations). Form fields are never removed, and links are removed only when you pick them. What the removed annotations said does not stay in the new file.
- **Save as text** reads only the text inside the PDF and puts it in a TXT file in page order. Pages whose text is a picture, such as scanned pages, come out empty.

## Try it for

| Situation                                                                       | Tools to use                             |
| ------------------------------------------------------------------------------- | ---------------------------------------- |
| Printing several documents on both sides at once, each starting on a front side | Pad for two-sided printing → Merge pages |
| A scanned document came out in reverse order or with pages on their side        | Reverse order, Rotate all                |
| Blank pages ended up between the pages of a scanned bundle                      | Remove blank pages                       |
| Putting a company or organization letterhead on every page                      | Add a background                         |
| Tidying up comments before sending a reviewed document                          | Remove annotations                       |
| Handing in several photos as one PDF                                            | Images to PDF                            |
| Reusing the text of a PDF in another document                                   | Save as text                             |
| A PDF is too large to attach to an email                                        | Make smaller                             |
| A PDF whose download stopped partway will not open                              | Repair file                              |
