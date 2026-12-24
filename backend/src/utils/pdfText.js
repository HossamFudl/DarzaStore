// src/utils/pdfText.js
// Draws text in a PDF, Arabic included. pdfkit's built-in fonts have no Arabic
// letters, and pdfkit lays text out left to right one word at a time, so
// Arabic words come out in the wrong order. Text with Arabic goes through the
// Unicode bidi algorithm here instead: each line is cut into runs of one
// direction, the runs are put in display order, and each is drawn whole so the
// font can join its letters. Text with no Arabic goes straight to pdfkit.
const fs = require("fs");
const path = require("path");
const bidi = require("bidi-js")();

const FONT_DIR = path.join(__dirname, "../../assets/fonts");
const ARABIC_FILES = {
  regular: fs.readFileSync(path.join(FONT_DIR, "IBMPlexSansArabic-Regular.ttf")),
  bold: fs.readFileSync(path.join(FONT_DIR, "IBMPlexSansArabic-Bold.ttf")),
};
const FONTS = {
  latin: { regular: "Helvetica", bold: "Helvetica-Bold" },
  arabic: { regular: "Arabic", bold: "Arabic-Bold" },
};

const ARABIC = /\p{Script=Arabic}/u;
const FIRST_SCRIPT = /[^\p{Script=Common}\p{Script=Inherited}\p{Script=Unknown}]/u;

// With features set, pdfkit lays a run out whole instead of word by word
const WHOLE = { features: [] };

const hasArabic = (text) => ARABIC.test(text);

// Call once per document, before drawing
function registerFonts(doc) {
  doc.registerFont(FONTS.arabic.regular, ARABIC_FILES.regular);
  doc.registerFont(FONTS.arabic.bold, ARABIC_FILES.bold);
}

// Cuts text into lines that fit width, in reading order. Each line is a
// [start, end) range of the text, without its trailing spaces.
function wrap(doc, text, width) {
  const lines = [];
  let start = null;
  let end = 0;
  for (const word of text.matchAll(/\S+\s*/g)) {
    const wordEnd = word.index + word[0].trimEnd().length;
    if (start !== null && doc.widthOfString(text.slice(start, wordEnd), WHOLE) > width) {
      lines.push([start, end]);
      start = null;
    }
    if (start === null) start = word.index;
    end = wordEnd;
  }
  if (start !== null) lines.push([start, end]);
  return lines;
}

// Splits a line into runs of one bidi level, in the order they are shown,
// left to right (rule L2 of the Unicode bidi algorithm).
function displayRuns(levels, start, end) {
  const runs = [];
  for (let i = start; i < end; i++) {
    const last = runs[runs.length - 1];
    if (last && last.level === levels[i]) last.end = i + 1;
    else runs.push({ start: i, end: i + 1, level: levels[i] });
  }

  const all = runs.map((r) => r.level);
  const lowestOdd = Math.min(...all) | 1;
  for (let level = Math.max(...all); level >= lowestOdd; level--) {
    for (let i = 0; i < runs.length; ) {
      if (runs[i].level < level) {
        i++;
        continue;
      }
      let j = i;
      while (j < runs.length && runs[j].level >= level) j++;
      runs.splice(i, j - i, ...runs.slice(i, j).reverse());
      i = j;
    }
  }
  return runs;
}

// The run's characters, as they must be handed to pdfkit. The font engine
// reverses a run itself when it starts with Arabic. When that guess is wrong
// (digits inside Arabic, or punctuation alone) the run is reversed here.
function runText(text, run, mirrored) {
  let s = "";
  for (let i = run.start; i < run.end; i++) s += mirrored.get(i) ?? text[i];
  const rightToLeft = run.level % 2 === 1;
  const engineReverses = ARABIC.test(s.match(FIRST_SCRIPT)?.[0] ?? "");
  return rightToLeft === engineReverses ? s : [...s].reverse().join("");
}

function linesOf(doc, text, width, direction) {
  const embedding = bidi.getEmbeddingLevels(text, direction);
  const mirrored = bidi.getMirroredCharactersMap(text, embedding);
  return wrap(doc, text, width).map(([start, end]) =>
    displayRuns(embedding.levels, start, end).map((run) => runText(text, run, mirrored)),
  );
}

function useFont(doc, text, bold) {
  const family = hasArabic(text) ? FONTS.arabic : FONTS.latin;
  doc.font(bold ? family.bold : family.regular);
}

// The height drawText would use. Set the font size first.
function textHeight(doc, text, { width, bold = false, direction } = {}) {
  text = String(text);
  useFont(doc, text, bold);
  if (!hasArabic(text)) return doc.heightOfString(text, { width });
  return linesOf(doc, text, width, direction).length * doc.currentLineHeight(true);
}

// Draws text at x, y in a box width wide, wrapping as needed. Set the font size
// and colour first. Returns the y just below the text.
// direction: "ltr" or "rtl" forces the paragraph's direction. Leave it out to
// take it from the first letter, which suits names and addresses.
function drawText(doc, text, x, y, { width, align = "left", bold = false, direction } = {}) {
  text = String(text);
  useFont(doc, text, bold);
  if (!hasArabic(text)) {
    doc.text(text, x, y, { width, align });
    return doc.y;
  }

  const lineHeight = doc.currentLineHeight(true);
  for (const runs of linesOf(doc, text, width, direction)) {
    const widths = runs.map((run) => doc.widthOfString(run, WHOLE));
    const lineWidth = widths.reduce((sum, w) => sum + w, 0);
    let cx = x;
    if (align === "right") cx += width - lineWidth;
    if (align === "center") cx += (width - lineWidth) / 2;
    runs.forEach((run, i) => {
      doc.text(run, cx, y, { ...WHOLE, lineBreak: false });
      cx += widths[i];
    });
    y += lineHeight;
  }
  doc.x = x;
  doc.y = y;
  return y;
}

module.exports = { registerFonts, drawText, textHeight };
