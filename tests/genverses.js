const { get } = require("./verses.js"), fs = require("fs");
const W = "*";
const V = {
  "Genesis 1:1": [W, W],
  "Psalm 139:14": ["I praise You, for I am fearfully and wonderfully made.", "I will praise thee; for I am fearfully and wonderfully made."],
  "Genesis 9:13": ["I have set My rainbow in the clouds.", "I do set my bow in the cloud."],
  "Genesis 18:14": ["Is anything too difficult for the LORD?", "Is any thing too hard for the Lord?"],
  "Psalm 56:3": [W, W],
  "Psalm 46:1": ["God is our refuge and strength, an ever-present help in times of trouble.", "God is our refuge and strength, a very present help in trouble."],
  "Exodus 14:14": ["The LORD will fight for you; you need only to be still.", W],
  "Joshua 1:9": ["Do not be afraid; do not be discouraged, for the LORD your God is with you wherever you go.", "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest."],
  "Proverbs 3:5": ["Trust in the LORD with all your heart.", "Trust in the Lord with all thine heart."],
  "Psalm 145:9": [W, W],
  "Luke 2:11": [W, W],
  "Mark 4:41": ["Who is this, that even the wind and the sea obey Him?", "What manner of man is this, that even the wind and the sea obey him?"],
  "John 6:35": ["I am the bread of life.", "I am the bread of life."],
  "Matthew 22:39": ["Love your neighbor as yourself.", "Thou shalt love thy neighbour as thyself."],
  "Mark 10:14": ["Let the little children come to Me, and do not hinder them! For the kingdom of God belongs to such as these.", "Suffer the little children to come unto me, and forbid them not: for of such is the kingdom of God."],
  "Matthew 28:6": ["He is not here; He has risen, just as He said!", "He is not here: for he is risen, as he said."],
  "Romans 6:23": [W, W], "Genesis 6:22": [W, W], "Genesis 15:6": [W, W], "Genesis 50:20": [W, W], "Deuteronomy 6:5": [W, W],
  "Ruth 1:16": ["For wherever you go, I will go, and wherever you live, I will live; your people will be my people, and your God will be my God.", "for whither thou goest, I will go; and where thou lodgest, I will lodge: thy people shall be my people, and thy God my God."],
  "1 Samuel 16:7": ["For man sees the outward appearance, but the LORD sees the heart.", "for man looketh on the outward appearance, but the Lord looketh on the heart."],
  "Psalm 23:1": ["The LORD is my shepherd; I shall not want.", "The Lord is my shepherd; I shall not want."],
  "Proverbs 3:5-6": [W, W], "Psalm 145:8": [W, W], "Matthew 7:12": [W, W], "Ephesians 4:32": [W, W],
  "Matthew 19:26": ["With man this is impossible, but with God all things are possible.", "With men this is impossible; but with God all things are possible."],
  "John 3:16": [W, W],
  "Acts 1:8": ["But you will receive power when the Holy Spirit comes upon you, and you will be My witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.", W],
  "Philippians 4:13": [W, W],
  "Psalm 119:105": [W, "Thy word is a lamp unto my feet, and a light unto my path."],
  "1 John 4:19": [W, W], "Psalm 118:24": [W, W], "Ephesians 6:1": [W, W],
};
const out = { BSB: {}, KJV: {} }, part = {};
let bad = 0;
Object.keys(V).forEach(function (ref) {
  ["BSB", "KJV"].forEach(function (tr, i) {
    const src = get(tr, ref), want = V[ref][i];
    if (want === W) { out[tr][ref] = src; if (!/[.!?]$/.test(src)) { bad++; console.log("ENDS BADLY", tr, ref, src.slice(-12)); } return; }
    part[ref] = 1;
    if (src.indexOf(want.replace(/[.]$/, "")) < 0) { bad++; console.log("NOT IN SOURCE", tr, ref, "|", want, "|", src); }
    out[tr][ref] = want;
  });
});
if (bad) process.exit(1);
const js = "/* Story Trail Bible verses. MADE BY A SCRIPT from the public-domain text files of the Berean Standard\n   Bible (dedicated to the public domain on April 30, 2023) and the King James Version. Nothing here is\n   typed from memory: tests/subjects.test.js checks every verse against the text files again. A verse\n   listed under part is a piece of its verse, quoted exactly, and is shown as \"from\" that verse. */\n(function () {\n  \"use strict\";\n  const RR = (window.RR = window.RR || {});\n  RR.bibleVerses = {\n    names: { BSB: \"Berean Standard Bible\", KJV: \"King James Version\" },\n    BSB: " + JSON.stringify(out.BSB, null, 1).replace(/\n/g, "\n    ") + ",\n    KJV: " + JSON.stringify(out.KJV, null, 1).replace(/\n/g, "\n    ") + ",\n    part: " + JSON.stringify(part) + ",\n    clean: function (t) { return String(t).replace(/\\s+/g, \" \").trim(); },\n    bookName: function (b) { b = String(b).replace(/^1 /, \"I \").replace(/^2 /, \"II \").replace(/^3 /, \"III \"); return b === \"Psalm\" ? \"Psalms\" : b; },\n  };\n})();\n";
fs.writeFileSync(require("path").join(__dirname, "..", "sub-bible-verses.js"), js);
console.log("wrote", Object.keys(V).length, "verses;", Object.keys(part).length, "are parts of a verse");
