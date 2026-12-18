// Banglish replies are shown in Latin letters. Spoken Bangla often comes back
// transcribed in Bengali script, so spell it the way people type Banglish:
// "ঠিক আছে, ইউটিউব খুলে দিয়েছি" becomes "thik ache, YouTube khule diyechi".
const nfc = (text) => text.normalize("NFC");

const consonants = {
  ক: "k",
  খ: "kh",
  গ: "g",
  ঘ: "gh",
  ঙ: "ng",
  চ: "ch",
  ছ: "chh",
  জ: "j",
  ঝ: "jh",
  ঞ: "n",
  ট: "t",
  ঠ: "th",
  ড: "d",
  ঢ: "dh",
  ণ: "n",
  ত: "t",
  থ: "th",
  দ: "d",
  ধ: "dh",
  ন: "n",
  প: "p",
  ফ: "f",
  ব: "b",
  ভ: "bh",
  ম: "m",
  য: "j",
  র: "r",
  ল: "l",
  শ: "sh",
  ষ: "sh",
  স: "s",
  হ: "h",
};
// A dot below (nukta) makes ড়, ঢ় and য়.
const nukta = { ড: "r", ঢ: "rh", য: "y" };
const vowels = {
  অ: "o",
  আ: "a",
  ই: "i",
  ঈ: "i",
  উ: "u",
  ঊ: "u",
  ঋ: "ri",
  এ: "e",
  ঐ: "oi",
  ও: "o",
  ঔ: "ou",
};
const signs = {
  "া": "a",
  "ি": "i",
  "ী": "i",
  "ু": "u",
  "ূ": "u",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou",
};
const virama = "্",
  dot = "়",
  chandrabindu = "ঁ",
  anusvara = "ং",
  visarga = "ঃ";

// Common words where letter rules give an unusual spelling, and English
// words people say in Banglish.
const words = new Map(
  Object.entries({
    হচ্ছে: "hocche",
    যাচ্ছে: "jacche",
    দিচ্ছে: "dicche",
    নিচ্ছে: "nicche",
    আসছে: "ashche",
    এসেছে: "esheche",
    এসো: "esho",
    বসো: "bosho",
    হও: "hou",
    হওয়া: "howa",
    ধন্যবাদ: "dhonnobad",
    ক্ষমা: "khoma",
    অপেক্ষা: "opekkha",
    জ্ঞান: "ggan",
    বিজ্ঞান: "biggan",
    দুঃখ: "dukkho",
    সত্যি: "sotti",
    সত্য: "shotto",
    সব: "shob",
    সবাই: "shobai",
    সবার: "shobar",
    সময়: "shomoy",
    সকাল: "shokal",
    সন্ধ্যা: "shondha",
    সেই: "shei",
    আপনি: "apni",
    আপনার: "apnar",
    আপনাকে: "apnake",
    আসছি: "ashchi",
    সার্চে: "search e",
    সরকার: "sorkar",
    দরকার: "dorkar",
    সংখ্যা: "shongkha",
    ইউটিউব: "YouTube",
    গুগল: "Google",
    ক্রোম: "Chrome",
    ব্রাউজার: "browser",
    ক্যালকুলেটর: "calculator",
    স্ক্রল: "scroll",
    ক্লিক: "click",
    সার্চ: "search",
    স্ক্রিন: "screen",
    ভিডিও: "video",
    বাটন: "button",
    ওপেন: "open",
    টাইপ: "type",
    উইন্ডো: "window",
    সেটিংস: "settings",
    সেটিং: "setting",
    ফাইল: "file",
    ফোল্ডার: "folder",
    অ্যাপ: "app",
    লিংক: "link",
    পেজ: "page",
    ট্যাব: "tab",
    মেসেজ: "message",
    ইমেইল: "email",
    ওকে: "okay",
    সরি: "sorry",
    প্লিজ: "please",
    টাস্ক: "task",
    মাউস: "mouse",
    কিবোর্ড: "keyboard",
    ডাউনলোড: "download",
    আপলোড: "upload",
    চ্যানেল: "channel",
    অপশন: "option",
    বক্স: "box",
    এরর: "error",
    ইন্টারনেট: "internet",
    ওয়েবসাইট: "website",
    অ্যাকাউন্ট: "account",
    কম্পিউটার: "computer",
    মোবাইল: "mobile",
    ফোন: "phone",
    নোটপ্যাড: "notepad",
  }).map(([bangla, latin]) => [nfc(bangla), latin]),
);

function parse(word) {
  const units = [];
  for (const ch of word) {
    const last = units.at(-1);
    if (consonants[ch]) {
      // য-ফলা doubles the consonant before it: জন্য is "jonno", বাক্য "bakko".
      // After অ it only carries the vowel sign: অ্যাপ is "app".
      if (ch === "য" && last?.dead) units.push({ raw: ch, c: "", v: "o*" });
      else if (ch === "য" && last?.c && last.v === "")
        units.push({ raw: ch, c: last.c, v: "o", keep: true });
      else units.push({ raw: ch, c: consonants[ch], v: "o*" });
    } else if (vowels[ch]) units.push({ c: "", v: vowels[ch], initial: true });
    else if (ch === dot && last?.raw && nukta[last.raw])
      last.c = nukta[last.raw];
    else if (signs[ch] && last?.raw) last.v = signs[ch];
    else if (ch === virama && last?.c) last.v = "";
    else if (ch === virama && last?.initial) {
      last.v = "";
      last.dead = true;
    } else if (ch === anusvara && last) last.nasal = "ng";
    else if (ch === chandrabindu && last) last.nasal = "n";
    else if (ch === visarga && last) last.visarga = true;
  }
  return units;
}
// Bangla drops the inherent "o" at the end of a word: কাজ is "kaj", not
// "kajo". After a conjunct it stays: বন্ধ is "bondho", যত্ন is "jotno".
function dropFinal(units) {
  const last = units.at(-1);
  if (!last || last.v !== "o*" || last.nasal) return;
  const before = units.at(-2);
  if (units.length > 1 && before?.v === "") last.v = "o";
  else if (units.length > 1) last.v = "";
  else last.v = "o";
}
// The inherent "o" also drops before the progressive ছ and the -টা/-টি
// suffix: করছি is "korchi", শুনছি "shunchi", কাজটা "kajta".
function dropMedial(units) {
  units.forEach((u, i) => {
    const next = units[i + 1];
    if (i === 0 || u.v !== "o*" || !next) return;
    if (next.raw === "ছ" || (next.raw === "ট" && ["a", "i"].includes(next.v)))
      u.v = "";
  });
}
function spell(units) {
  let out = "";
  units.forEach((u, i) => {
    const next = units[i + 1];
    // ছ is "chh" only at the start of a word: ছেলে "chhele", আছে "ache".
    const c =
      u.raw === "ছ" && i > 0
        ? "ch"
        : u.raw === "চ" && u.v === "" && next?.raw === "ছ"
          ? "c"
          : u.c;
    let v = u.v === "o*" ? "o" : u.v;
    // A chandrabindu is only heard before another consonant: বাঁশ "bansh".
    const nasal = u.nasal === "n" && !next?.c ? "" : u.nasal || "";
    out += c + v + nasal + (u.visarga ? "h" : "");
  });
  return out;
}
function romanizeWord(word) {
  const known = words.get(word);
  if (known) return known;
  const units = parse(word);
  if (!units.length) return "";
  dropFinal(units);
  dropMedial(units);
  return spell(units);
}
function romanize(text) {
  if (typeof text !== "string" || !/[ঀ-৿]/.test(text)) return text;
  return nfc(text)
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/।|॥/g, ".")
    .replace(/[ঀ-৿‌‍]+/g, (word) => romanizeWord(word.replace(/[‌‍]/g, "")));
}
module.exports = { romanize };
