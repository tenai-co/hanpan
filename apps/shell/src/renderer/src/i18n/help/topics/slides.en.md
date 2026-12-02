# AI Slides: presentations

AI Slides is the presentation editor. It opens and saves .pptx files.

## The interface

- **Ribbon**: the Home tab gathers insert and format (text box, shape, picture, table, chart), font and paragraph, and align and arrange (stacking order, alignment, equal spacing).
- **Thumbnail pane** (left): click a slide to go to it, drag to reorder, and right-click for new slide, duplicate and delete.
- **Editing area**: edit what you see. Drag to move, use the sizing handles to resize, and alignment guides help place things.
- **Notes**: write speaker notes for each slide. Notes are kept when you export.

- **Comments**: review comments are saved in the .pptx file. The comments pane first shows only the current slide's comments; switch it to **All pages** to see comments on every slide. Ask the AI and it reads the comments.

## Ribbon tabs

On macOS the tab strip starts at Home; on Windows a **File** tab comes first.

- **Home**: insert and format (text box, shape, picture, table, chart), font and paragraph, align and arrange (stacking order, alignment, equal spacing), and layout.
- **Insert**: text box, table (pick rows and columns), pictures, WordArt, header/footer, **Date & Time**, **Slide Number**, symbols and equations, **Video**, **Audio**, **Sound Effects** and **Screen Recording**. **Zoom** inserts a button that jumps to another slide (click it during a slide show to go to that slide).
- **Draw**: the **Pen** (draw by hand on the slide, saved as ink), the **Highlighter** (translucent, thicker strokes) and the **Eraser**; pick colour and width under **Pen Style** / **Highlighter Style**. **Erase All** removes everything drawn. Click the active tool again to stop drawing.
- **Design**: themes, **Format Background** (solid, gradient or picture background, with apply to all) and **Slide Size** (landscape, portrait, custom). Masters and layouts are edited in **Slide Master** on the View tab.
- **Transitions**: pick how the current slide appears (a transition effect). The effect plays in PowerPoint's slide show too. **Apply To All** gives every slide the same effect, and **None** removes it.

![The Transitions tab](img/slides-transitions.png)

- **Animations**: give the selected object entrance, emphasis or exit effects, and set **Motion Paths** (moving along a set path). **Preview** plays the slide's animations in the editing area. **None** removes the effects.

![The Animations tab](img/slides-animations.png)

Try it: select the title text box ▸ open the Animations tab ▸ pick an entrance effect ▸ click **Preview** and it plays in the editing area.

- **Slide Show**: play **From Beginning** or **From Current Slide**. **Presenter View**, **Custom Slide Show**, **Hide Slide** and **Rehearse Timings** are on this tab too. The **Set Up Slide Show** and **Record** buttons are visible but not available yet.
- **Review**: AI **Spelling** and **Translate**, **New Comment** on the current slide (written into the .pptx and visible in PowerPoint), and the comments pane.
- **View**: **Normal** (thumbnails and editing area), **Outline View** (skim the text and jump around), **Slide Sorter** (every slide in a grid; double-click to edit), **Reading View** (full screen, one slide at a time; Esc to exit) and **Slide Master**. It also turns **Ruler**, **Gridlines**, **Guides**, **Notes** and the **Thumbnail Pane** on and off, and holds zoom and **Fit to Window**.
  - These on/off settings last only while the app is open. When you open the app again they are back to their defaults. The exceptions are the ones you would hate to lose: **guide** positions are saved with the file, and the thumbnail pane remembers its width.
  - **Custom Slide Show** (Slide Show tab) plays only the slides you pick, in the order you set, and is saved with the file.

## Right-click menus

The menu depends on where you right-click.

- **On an empty editing area**: new slide (layout selectable), cut/copy/paste the slide (also **Paste as Picture** and **paste slide (Keep Source Formatting)**), duplicate/delete/hide slide, **Add Section (before this slide)**, section rename/move up/move down/remove/collapse all/expand all, **Format Background…** / **Change Background Picture…**, and **Reset Slide**.
- **With an object selected**: edit text, hyperlink, size and position, **align** (left/center/right/top/middle/bottom) and distribute horizontally/vertically, bring forward/send backward, group/ungroup/regroup, flip horizontal/vertical, crop picture/remove background/save as picture, change shape, **Set as Default Shape** and **Edit Points**. Objects with text also get bold/italic/underline/bullets/numbering.
- **With a table selected**: insert rows/columns (above/below/left/right), delete rows/columns, merge cells/merge right/merge down, split cell, **Cell Shading**, and vertical alignment of the text in a cell (top/middle/bottom).

## Content

- You can insert text boxes, shapes (fill/outline/shadow), pictures (crop/replace), tables and charts (column/bar/line/pie and more, with editable data).
- Masters and layouts set fonts, placeholders and backgrounds all at once. A new slide follows the layout you pick.
- Theme colours and fonts follow the theme.

## AI generation

- Click the **AI Slides** card on the Home screen and a blank presentation opens. Write a topic or outline (purpose, rough number of slides) in the AI panel, and the AI builds a whole deck.
- Without a key for an image-generation provider the AI cannot draw new pictures, so it uses pictures found by image search instead. See [AI models and settings](help://ai-models).
- After the deck is made you can keep refining it in the AI panel.
- Right-click selected text or a picture/video/audio object ▸ **Hide the selection from AI** to keep it out of the AI's sight (details in the AI panel chapter). A slide with hidden content is left out of the automatic screen check.

## Presenting and export

- **Export as PDF…**: draws the slides one by one as pictures in an invisible window. For many slides it shows progress, and a safeguard stops it if it takes too long.
- **Export as Images…**: exports each slide as a picture file. Pick the file format: PNG (sharp, larger files) or JPG (smaller files).
- Present as a full-screen slide show from the Slide Show tab.

## Saving

Saving to .pptx and reopening gives you the same file. Slides you did not touch stay identical to the original file down to the byte, and notes, masters and comments stay as they are.
