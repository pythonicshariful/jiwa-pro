const test = require("node:test");
const assert = require("node:assert/strict");
const { romanize } = require("../app/banglish");
const {
  languageCatalog,
  languageCode,
  languageInstructions,
  whisperLanguage,
  quickCommand,
} = require("../app/languages");

test("Bengali replies are shown as Banglish in Latin letters", () => {
  assert.equal(
    romanize("ঠিক আছে, ইউটিউব খুলে দিয়েছি।"),
    "thik ache, YouTube khule diyechi.",
  );
  assert.equal(
    romanize("আমি এখন সার্চে ক্লিক করছি"),
    "ami ekhon search e click korchi",
  );
  const spelled = {
    নিচে: "niche",
    উপরে: "upore",
    শুনছি: "shunchi",
    বাংলা: "bangla",
    বাংলাদেশ: "bangladesh",
    ধন্যবাদ: "dhonnobad",
    জন্য: "jonno",
    বন্ধ: "bondho",
    যত্ন: "jotno",
    অনেক: "onek",
    কেমন: "kemon",
    ছেলে: "chhele",
    আচ্ছা: "accha",
    কাজটা: "kajta",
    ঘরটা: "ghorta",
    বলছে: "bolche",
    দেখছি: "dekhchi",
  };
  for (const [bangla, latin] of Object.entries(spelled))
    assert.equal(romanize(bangla), latin, bangla);
  assert.equal(romanize("কাজ চলছে"), "kaj cholche");
  assert.equal(romanize("হয়ে গেছে"), "hoye geche");
  assert.equal(romanize("১২৩ ভিডিও"), "123 video");
});

test("text without Bengali script is left exactly as it was", () => {
  for (const text of ["Done", "Paused · You took control", "", "café 日本"])
    assert.equal(romanize(text), text);
  assert.equal(romanize(undefined), undefined);
});

test("Bangla is a language choice that understands English and Banglish", () => {
  assert.equal(languageCode("bn"), "bn");
  assert.equal(whisperLanguage("bn"), "bn");
  const entry = languageCatalog().find((l) => l.id === "bn");
  assert.equal(entry.label, "Bangla (Bengali)");
  assert.equal(entry.native, "বাংলা");
  assert.deepEqual(entry.examples, [
    "নিচে স্ক্রল করো",
    "উপরে স্ক্রল করো",
    "ক্যালকুলেটর খোলো",
    "ব্রাউজার খোলো",
  ]);
  assert.deepEqual(entry.status, {
    listening: "শুনছি",
    working: "কাজ চলছে",
    done: "হয়েছে",
  });
  const rule = languageInstructions("bn");
  assert.match(rule, /Bangla \(Bengali\), English or Banglish/);
  assert.match(rule, /Bengali script/);
  // Bangla, Banglish and English quick commands all work.
  for (const text of ["নিচে স্ক্রল করো", "niche scroll koro", "scroll down"])
    assert.deepEqual(
      quickCommand(text, "bn"),
      { action: "scroll", dy: 600 },
      text,
    );
  assert.deepEqual(quickCommand("ব্রাউজার খুলুন", "bn"), {
    action: "open",
    text: "browser",
  });
});

test("Banglish is a language choice that understands Bangla and English", () => {
  assert.equal(languageCode("bn-Latn"), "bn-Latn");
  assert.equal(whisperLanguage("bn-Latn"), "bn");
  const entry = languageCatalog().find((l) => l.id === "bn-Latn");
  assert.equal(entry.label, "Banglish (Bangla in Latin letters)");
  assert.equal(entry.native, "Banglish");
  assert.deepEqual(entry.examples, [
    "niche scroll koro",
    "upore scroll koro",
    "calculator kholo",
    "browser kholo",
  ]);
  assert.deepEqual(entry.status, {
    listening: "shunchi",
    working: "kaj cholche",
    done: "hoye geche",
  });
  const rule = languageInstructions("bn-Latn");
  assert.match(rule, /Bangla, English or Banglish/);
  assert.match(rule, /Latin/);
  assert.match(rule, /never in Bengali script/);
  // Bangla, Banglish and English quick commands all work.
  for (const text of ["নিচে স্ক্রল করো", "niche scroll koro", "scroll down"])
    assert.deepEqual(
      quickCommand(text, "bn-Latn"),
      { action: "scroll", dy: 600 },
      text,
    );
  assert.equal(quickCommand("niche scroll koro", "de"), undefined);
});
