# AI Sheets: spreadsheets

AI Sheets is the spreadsheet editor. Calculation runs in a separate Rust calculation program (if it stops, the app as a whole keeps running). It opens and saves .xlsx files, and opens .csv and .tsv files as tables.

## The interface

- **Ribbon**: seven basic tabs, plus extra tabs that appear when you select a chart, table, shape or picture. Each tab is described below.
- **Formula bar**: shows the selected cell's formula and lets you edit it. Common functions are supported.
- **Sheet tabs** (bottom of the window): add, rename, delete and reorder sheets.
- **Cell editing**: double-click a cell or just start typing. Enter confirms and moves down, Tab moves right, and Esc cancels the entry (as in Excel).
- **Shortcuts**: the same as Excel (Ctrl+C/V/X, Ctrl+Z/Y, Ctrl+F and so on).

## Ribbon tabs

- **Home**: font, fill, borders, number formats (currency/percent/**Thousands**, **Increase decimal** and **Decrease decimal**), alignment, **Merge & Center**, row/column insert and size, **Conditional Formatting**, **Format as Table**, **Cell Styles**, clipboard and **Format Painter**, and **Sort & Filter**.
- **Insert**: pictures, shapes, text boxes, links, comments, checkboxes, header/footer, symbols and equations. There are **nine chart types** (column, bar, line, area, pie, scatter, radar, doughnut, and a combo of column and line), and **Recommended Charts** picks charts that suit the selected data and previews them. There is also **PivotChart**, built from the cell you are in; **Sparklines** (line, column, win/loss), small charts inside a cell; and **Slicer** and **Timeline** for filtering a PivotTable.
  - Charts, PivotCharts and sparklines go into the saved file as real objects.
  - **Slicer** and **Timeline** are controls that exist only while the file is open. The filtering they do is saved, so Excel shows the same PivotTable, but the slicer button itself does not go into the file.
- **Page Layout**: theme colours and fonts, margins, orientation, **Print Titles** (rows to repeat on every page), whether to print gridlines and row/column headings, and page break preview.
- **Formulas**: AutoSum and Insert Function, defining names (including Create from Selection), Trace Precedents/Trace Dependents, the Watch Window, and recalculating the sheet or workbook.
- **Data**: sort and filter (including advanced filter and clear filter), Text to Columns, Merge Workbooks and Refresh All.
- **Review**: browsing comments (**Show Comments**, previous/next comment), AI **Translate**, and the **Protection** group (**Protect Sheet**, **Protect Workbook**, **Allow Edit Ranges**).
  - **Protect Sheet** opens the **Protect Sheet** window. **Password to unprotect sheet (optional)** can stay empty; if you type one, type it again under **Confirm password**. In the **Allow all users of this worksheet to:** list below, tick what people may still do while the sheet is locked (select locked cells, format cells, insert rows and so on). Once the sheet is protected, the same button becomes **Unprotect Sheet**. Protection without a password comes off at once; protection with a password asks for it.
  - **Protect Workbook** locks the workbook's structure, such as adding or deleting sheets. It has no password and applies at once, with no confirmation window. Only a note in the status bar at the bottom says it will be written to the file on save, and clicking again (**Unprotect Workbook**) removes it. A workbook structure that another program locked with a password cannot be changed here. Both kinds of protection are written into the .xlsx file.
  - **Allow Edit Ranges** marks the cells that stay editable while the rest of the sheet is locked.
- **View**: turns gridlines, the **Formula Bar**, row/column headings and **Highlight active row & column** on and off. Zoom, the **Normal** view and **Page Break Preview** are here too. Gridline and heading settings are saved with the sheet; the row/column highlight is a setting for your own screen only.
- **Chart Design**: appears only when a chart is selected. Change the chart type, style and colours, and the data range. In the same way, a **Table Design** tab appears for a table, and **Shape Format** and **Picture Format** tabs for shapes and pictures.

The Data tab, button by button (from the left of the picture):

![The Data tab](img/sheets-data.png)

- **PivotTable**: build a PivotTable from the current range and drag fields to add them up.
- **Refresh**: recalculate the current PivotTable's data.
- **From Text/CSV**: import a .csv or .txt file as a new sheet, split by a delimiter.
- **Merge Workbooks**: bring sheets from another .xlsx file into this one.
- **Refresh All**: recalculate every PivotTable and all external data.
- **Sort** (drop-down menu): pick ascending, descending or custom sort (by several columns).
- **Filter**: adds ▼ drop-down buttons to the header row. Tick the values to keep.
- The three small stacked buttons next to it: **Clear** (bring every filtered row back), **Reapply** (run the current filter again), **Advanced** (filter with a criteria range).
- **Text to Columns** (drop-down menu): split one column into several by a delimiter or a fixed width.
- **Flash Fill**: type one example and the rest of the column fills in to match it (Ctrl+E).
- **Remove Duplicates**: delete rows that repeat, judged by the columns you pick.
- **Data Validation** (drop-down menu): set input rules for the selection (drop-down lists, number ranges and so on).
- **Consolidate**: gather several ranges into one place and combine them by category.
- **What-If Analysis** (drop-down menu): **Goal Seek** finds the value of one input cell that makes a formula cell reach the value you want.
- **Group / Ungroup** (drop-down menu): group rows or columns so they fold and unfold.
- **Subtotal**: insert a subtotal row for each category.

The Formulas tab, button by button:

![The Formulas tab](img/sheets-formulas.png)

- **Insert Function** (fx): find and pick a function, and a helper window opens for filling in its arguments.
- **AutoSum** (drop-down menu): one click inserts SUM, and the menu also offers average, count, max and min.
- **Recently Used / Financial / Logical / Text / Date & Time / Lookup & Reference / Math & Trig / More Functions**: browse functions by category and insert them.
- **Name Manager**: view, create and delete named ranges.
- **Define Name** (drop-down menu): give the selection a name. **Use in Formula** puts an existing name into a formula, and **Create from Selection** names ranges from the text in their header row or column.
- **Trace Precedents / Trace Dependents**: blue arrows show where a formula's data comes from and where it goes. **Remove Arrows** clears them.
- **Show Formulas**: cells show the formula itself instead of the result.
- **Error Checking**: finds formula errors and explains them.
- **Watch Window**: keep cells you care about in view and watch their current values.
- **Calculation Options** (drop-down menu): choose automatic or manual recalculation. In manual mode, click **Calculate Now** / **Calculate Sheet** beside it to calculate by hand.

## Numbers and formatting

- Number formats: general, number, currency, percent, date/time, fraction, scientific and more.
- Alignment, text wrapping, merged cells, borders and fills are available.
- Change row heights and column widths by dragging the boundary; double-click the boundary to fit the content automatically.

## Data

**Sort and filter** (for example, sorting one column from largest to smallest):

1. Click **any cell in the column** you want to sort (no need to select the whole column).
2. Click Home tab ▸ **Sort & Filter** ▸ **Sort Z → A**. Each row moves as a whole (the connected range is treated as one).
3. To sort by your own rules (several columns, by colour), choose **Custom Sort…** in the same menu.
4. To filter, select the header row and click **Sort & Filter ▸ Filter**. Each header gets a ▼ button; tick the values to keep. Clear the filter and every row shows again.

- Sort and filter.
- Freeze panes.
- .csv / .tsv files: open directly as a table (a tab-separated .tsv is read as one table too). Saving writes the original format back.

## Right-click menus

- **On a cell**: the editor's own menu, with everyday items such as cut, copy, paste, insert and delete rows/columns, hide, merge cells, freeze panes, Insert Function and Define Name.
- **On the status bar at the bottom**: choose which statistics the status bar shows (average, count, sum and so on). Your choice is kept.
- **On a sheet tab at the bottom**: add, rename, delete, tab colour, hide and more.
- The right-click menu of the tab strip at the top is covered in [Tabs and window management](help://tabs-and-windows).

## AI

- In the AI panel at the side, select a range and give an instruction in plain words (change formatting, create data, write formulas, insert charts and so on). On the ribbon, **AI Check** finds formula errors and odd values, and **AI Analyze** sums up the key points and trends of the data.
- Attach files with the 📎 button, or drag files onto the panel. The files go to the AI with your question, and pictures show as small previews.
- An answer can mention a cell address. Click the address and the grid jumps to that cell.
- A change the AI made can be rolled back with the **Undo** button in the panel (the same as Ctrl+Z).

## Saving and export

- Saves .xlsx (formulas and formatting stay as they are). Save As and Export to PDF follow the page breaks used for printing.
- Autosave follows the app-wide rule (it turns on after you save once by hand).

## Stability

- The calculation program runs separately from the screen. If extreme data makes the calculation stop, you see a message and the app tries to recover your work; the app as a whole does not close.
