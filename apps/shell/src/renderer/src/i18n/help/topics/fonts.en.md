# Fonts: system fonts and installing font files

## The font lists

The font box is on each editor's Home tab.

Each editor's font list combines two things. One is the fonts installed on this PC; the other is a set of candidate fonts that Windows and macOS usually include. The candidates include the standard fonts for many scripts, and Korean, Chinese and Japanese fonts also appear under the local names their systems report (for example 맑은 고딕, Malgun Gothic). When the PC can report its installed fonts, the list groups only the fonts that really exist; when it cannot, it shows every candidate.

Every font in the list is either installed on this PC or shipped with the app. No font is downloaded from the internet.

## Installing a font file (AI Slides)

- Click **Install font file…** at the bottom of the AI Slides font list to add font files you already have (.ttf, .otf, .ttc, .otc).
- The files you pick are copied into the app's own font folder. They are used only in this app and are not installed into Windows. Open presentations lay out their text again with the new font.
- When the files hold a single font family, it is applied at once to the text you have selected.
- A font installed this way does not appear in the list. To use it again later, type its name into the font box.
- Several weights of one family (Regular, Bold and so on) can be installed side by side.
- There is no way yet to remove a font installed this way from inside the app.

## The font list in AI Design

In AI Design, select a text box and the **Font** list appears in the panel on the right. Unlike the other editors, this list is split into four groups. AI Design shows only while **Korean document features** in Settings ▸ General is on.

- **Hanpan fonts (same on every PC)**: fonts that ship with Hanpan: Pretendard (프리텐다드), Noto Serif KR (본명조), Gowun Batang (고운바탕), Gowun Dodum (고운돋움), Black Han Sans (검은고딕), Do Hyeon (도현), and the Latin fonts Bebas Neue, Archivo Black, Space Grotesk and Playfair Display. Because they are in the app, they look the same on whichever PC opens the design.
- **Free fonts from Gongu (same on every PC)**: Noto Sans KR (본고딕), SeoulNamsan (서울남산체), MunhwajaeDolbom (문화재돌봄체), GyeonggiTitle (경기천년제목), and Hakgyoansim Poster, Chilpanjiugae and Siganpyo (학교안심 포스터·칠판지우개·시간표). These ship with Hanpan too.
- **Fonts on this PC**: the fonts installed on this PC, read the first time you open the list. Hangul fonts come first. (With the Korean UI, a font that has a Korean name is listed under that name, for example 맑은 고딕.) If they cannot be read, only a few fonts most Windows PCs have are shown (맑은 고딕, 함초롬돋움, 함초롬바탕, HY헤드라인M, 나눔고딕, Arial, Georgia). On another PC that lacks the font, the text shows in a different font.
- **Added fonts**: fonts you added with **Add a font file…** below. This group shows only when you have added a font.
- **Add a font file…** at the very bottom of the list lets you pick a font file (.ttf, .otf, .woff, .woff2). One file can be up to 10 MB; a larger one gets a message. The font is named after the file name without its extension and is applied at once to the selected text box.
- An added font is not installed into Windows: it is saved inside the design file. So the design looks the same with that font when you open the file on another PC.

## Fonts a document needs but you do not have

- A document that uses a font that is not installed on this PC is shown with a similar substitute font.

## CJK typography

- When you use Korean, Chinese or Japanese (CJK) fonts in AI Docs, punctuation compression and the rules for characters that may not start or end a line are applied the same way Microsoft Word applies them (see the AI Docs chapter).
