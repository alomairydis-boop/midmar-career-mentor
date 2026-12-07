import { EXPERIENCE_LINKS, SKILL_LINKS, type OptionLink } from "../data/matching";
import { ROLES, type Role as RoleData } from "../data/roles";

export type Answers = { skills: string[]; experience: string[]; story: string };
export type Role = {
  id: string;
  name_ar: string;
  match: number;
  skills: string[];
  why: string;
  plan: { title: string; detail: string; time: string }[];
};
export type MentorResult = {
  status: "ok" | "no_match";
  closest_field: string | null;
  roles: Role[];
};

export const SKILLS = [
  "التنظيم والتخطيط",
  "التواصل",
  "الكتابة",
  "التحليل",
  "التصميم",
  "البرمجة",
  "التفاوض",
  "أخرى",
];
export const EXPERIENCES = ["مشاريع", "ما عندي خبرة للحين", "أخرى", "تطوع", "تدريب"];
export const MAX_STORY_LENGTH = 500;
export const ANALYSIS_TIMEOUT = 25_000;
export const ANALYSIS_DELAY = 1_500;
export function emptyAnswers(): Answers {
  return { skills: [], experience: [], story: "" };
}
export function toggleSkill(selected: string[], skill: string): string[] {
  if (selected.includes(skill)) return selected.filter((item) => item !== skill);
  return selected.length < 3 ? [...selected, skill] : selected;
}
export function toggleExperience(selected: string[], experience: string): string[] {
  if (selected.includes(experience)) return selected.filter((item) => item !== experience);
  if (experience === "ما عندي خبرة للحين") return [experience];
  return [...selected.filter((item) => item !== "ما عندي خبرة للحين"), experience];
}

// The only data boundary. Keeps the async contract so the UI timeout and error
// handling stay unchanged; the delay lets the analysis screen show.
export async function getResult(answers: Answers): Promise<MentorResult> {
  await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY));
  return matchAnswers(answers);
}

// ---------------------------------------------------------------------------
// Local matcher. Runs entirely in the browser: no network, no model calls.
// ---------------------------------------------------------------------------

const MAX_MATCH = 92;
// One skill and no story (or a story that matched no role) is too little to be
// confident: cap the match lower.
const THIN_ANSWERS_MAX_MATCH = 70;
const NO_MATCH_BELOW = 50;
// A clear story (3 distinct matching words) is worth as much as two strong option links,
// enough to move a role into the top 3.
const STORY_BONUS_PER_WORD = 2;
const STORY_BONUS_MAX = 6;
// A story counts for a role only when at least this many distinct words match it.
const MIN_STORY_WORDS = 2;
const QUOTE_MAX_WORDS = 6;
const MIN_KEYWORD_LENGTH = 3;

// Arabic normalisation by code point: alef with hamza/madda (0x0623, 0x0625, 0x0622) to
// bare alef (0x0627), taa marbuta (0x0629) to haa (0x0647), alef maqsura (0x0649) to
// yaa (0x064A); tashkeel (0x064B-0x065F, 0x0670) and tatweel (0x0640) removed.
const CHAR_MAP: Record<number, number> = {
  0x0623: 0x0627,
  0x0625: 0x0627,
  0x0622: 0x0627,
  0x0629: 0x0647,
  0x0649: 0x064a,
};
const isDropped = (code: number) =>
  (code >= 0x064b && code <= 0x065f) || code === 0x0670 || code === 0x0640;

export function normalizeArabic(text: string): string {
  let out = "";
  for (const char of text.toLowerCase()) {
    const code = char.codePointAt(0) ?? 0;
    if (isDropped(code)) continue;
    const mapped = CHAR_MAP[code];
    out += mapped === undefined ? char : String.fromCodePoint(mapped);
  }
  return out;
}

// Light stemming, applied the same way to story and role text, so "صوتي" meets "صوته",
// "نظمت" meets "ينظم" and "قانون" meets "القانون". Each step keeps at least 3 letters.
//  1. one article/conjunction prefix (only multi-letter ones plus waw: single ب/ل/ف
//     would collapse unrelated words);
//  2. one present-tense verb prefix ي/ت/ا on words of 4+ letters (ن is left alone: too
//     many roots start with it);
//  3. one common suffix: plural/pronoun/past-tense endings.
const ARTICLE_PREFIXES = ["وال", "بال", "فال", "كال", "لل", "ال", "و"];
const VERB_PREFIXES = ["ي", "ت", "ا"];
// ك is deliberately absent: stripping it merged "أرتبك" (get flustered) with "يرتب" (arrange).
const SUFFIXES = ["ات", "ين", "ون", "ها", "هم", "نا", "ه", "ي", "ت"];

function stripArticle(word: string): string {
  for (const prefix of ARTICLE_PREFIXES) {
    if (word.startsWith(prefix) && word.length - prefix.length >= MIN_KEYWORD_LENGTH)
      return word.slice(prefix.length);
  }
  return word;
}
function stem(word: string): string {
  let s = stripArticle(word);
  if (s.length >= 4 && VERB_PREFIXES.some((p) => s.startsWith(p))) s = s.slice(1);
  for (const suffix of SUFFIXES) {
    if (s.endsWith(suffix) && s.length - suffix.length >= MIN_KEYWORD_LENGTH) {
      s = s.slice(0, -suffix.length);
      break;
    }
  }
  return s;
}

// Words too common in stories and role text to say anything about fit (normalised form).
const STOPWORDS = new Set([
  "من",
  "في",
  "علي",
  "الي",
  "عن",
  "مع",
  "او",
  "ما",
  "لا",
  "لو",
  "ولو",
  "لي",
  "اللي",
  "التي",
  "الذي",
  "هو",
  "هي",
  "هم",
  "انا",
  "احنا",
  "قبل",
  "بعد",
  "بين",
  "كل",
  "اي",
  "شي",
  "شيء",
  "بس",
  "زين",
  "فعلا",
  "دايما",
  "دائما",
  "مثل",
  "اكثر",
  "بشكل",
  "ليش",
  "وش",
  "كيف",
  "يحب",
  "احب",
  "حبيت",
  "عنده",
  "عندي",
  "يعرف",
  "اعرف",
  "ناس",
  "اصحابه",
  "اصحابي",
  "العاب",
  "لعبه",
  "لعب",
  "العب",
  "فرق",
  "فريق",
  "ايسبورت",
  "بطولات",
  "بطوله",
  "مباريات",
  "مباراه",
  "لاعب",
  "لاعبين",
  "جمهور",
  // generic words in fits_backgrounds ("أي تخصص مع شغف/خبرة/معرفة عميقة ...")
  "تخصص",
  "شغف",
  "خبره",
  "معرفه",
  "عميقه",
  "عاليه",
  "علوم",
  // "work" in any form (اشتغل/يشتغل/اشتغلت all stem to this): says nothing about fit
  "شتغل",
  "كان",
  "كنت",
  "صار",
  "هذا",
  "هذي",
  "ذلك",
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "was",
  "you",
]);

function tokens(text: string): string[] {
  return normalizeArabic(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
function keywordStem(word: string): string | null {
  if (STOPWORDS.has(word) || STOPWORDS.has(stripArticle(word))) return null;
  const stemmed = stem(word);
  if (stemmed.length < MIN_KEYWORD_LENGTH || STOPWORDS.has(stemmed)) return null;
  return stemmed;
}
function stemsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  return Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a));
}

// Keywords per role come only from its signals, core_skills and fits_backgrounds.
const ROLE_KEYWORDS = new Map<string, string[]>(
  ROLES.map((role) => [
    role.id,
    [
      ...new Set(
        [...role.signals, ...role.core_skills, ...role.fits_backgrounds]
          .flatMap(tokens)
          .map(keywordStem)
          .filter((s): s is string => s !== null),
      ),
    ],
  ]),
);

type StoryWord = { original: string; stem: string | null };
function storyWords(story: string): StoryWord[] {
  return story
    .split(/\s+/)
    .filter(Boolean)
    .map((original) => {
      const normalized = tokens(original)[0] ?? "";
      return { original, stem: normalized ? keywordStem(normalized) : null };
    });
}

/** indexes: story word positions that matched this role, in story order. */
type StoryMatch = { bonus: number; indexes: number[] };
function matchStory(words: StoryWord[], roleId: string): StoryMatch {
  const keywords = ROLE_KEYWORDS.get(roleId) ?? [];
  const matched = new Set<string>();
  const indexes: number[] = [];
  words.forEach((word, index) => {
    const wordStem = word.stem;
    if (!wordStem) return;
    const keyword = keywords.find((k) => stemsMatch(wordStem, k));
    if (!keyword) return;
    matched.add(keyword);
    indexes.push(index);
  });
  // A single matching word is too thin to be evidence: no bonus and nothing to quote.
  if (matched.size < MIN_STORY_WORDS) return { bonus: 0, indexes: [] };
  return { bonus: Math.min(STORY_BONUS_MAX, matched.size * STORY_BONUS_PER_WORD), indexes };
}

// Quote marks are removed from quoted words so they can't break the surrounding quote.
const QUOTE_CHARS = new Set([0x00ab, 0x00bb, 0x0022]);
const stripQuoteChars = (word: string) =>
  [...word].filter((char) => !QUOTE_CHARS.has(char.codePointAt(0) ?? 0)).join("");

// A word that ends with one of these closes a clause: , . ! ? ; : and Arabic comma,
// semicolon and question mark (0x060C, 0x061B, 0x061F).
const CLAUSE_END = new Set([0x2c, 0x2e, 0x21, 0x3f, 0x3b, 0x3a, 0x060c, 0x061b, 0x061f]);
const endsClause = (word: string) => CLAUSE_END.has(word.codePointAt(word.length - 1) ?? 0);

/**
 * Up to QUOTE_MAX_WORDS of the user's own words containing the matched word, unchanged.
 * Starts at the beginning of the clause when the match is close enough to it, otherwise
 * at the matched word itself, and stops at the end of the clause.
 */
function quoteAt(words: StoryWord[], index: number): string {
  let clauseStart = index;
  while (clauseStart > 0 && !endsClause(words[clauseStart - 1]!.original)) clauseStart--;
  const start = index - clauseStart < QUOTE_MAX_WORDS ? clauseStart : index;
  let end = start;
  while (
    end < words.length - 1 &&
    end - start + 1 < QUOTE_MAX_WORDS &&
    !endsClause(words[end]!.original)
  )
    end++;
  return words
    .slice(start, end + 1)
    .map((w) => stripQuoteChars(w.original))
    .filter(Boolean)
    .join(" ")
    .replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, "");
}

const OPEN_QUOTE = String.fromCodePoint(0x00ab);
const CLOSE_QUOTE = String.fromCodePoint(0x00bb);
const EXPERIENCE_PHRASE: Record<string, string> = {
  مشاريع: "المشاريع",
  تطوع: "التطوع",
  تدريب: "التدريب",
};
// Options can contain "و" themselves ("التنظيم والتخطيط"), so 2+ items are separated
// with "، و" to keep each option readable as one item.
const joinAr = (items: string[]) => items.join("، و");
const sentence = (text: string) => text.trim().replace(/\.+$/, "") + ".";

function buildWhy(
  role: RoleData,
  skills: string[],
  experience: string[],
  quote: string | null,
): string {
  const first = sentence(`هذا الدور ${role.summary}`);
  const expList = joinAr(experience.map((e) => EXPERIENCE_PHRASE[e] ?? e));
  let basis = "";
  if (skills.length && experience.length) basis = `اخترت ${joinAr(skills)} مع خبرتك في ${expList}`;
  else if (skills.length) basis = `اخترت ${joinAr(skills)}`;
  else if (experience.length) basis = `عندك خبرة في ${expList}`;

  const quoted = quote ? `قلت ${OPEN_QUOTE}${quote}${CLOSE_QUOTE}` : "";
  let second: string;
  if (basis && quoted) second = `${basis}، و${quoted}، وهذا قريب من شغله اليومي`;
  else if (basis) second = `${basis}، وهذا أساس شغله`;
  else if (quoted) second = `${quoted}، وهذا قريب من شغله اليومي`;
  else second = "إجاباتك قريبة من مهاراته الأساسية";
  return `${first} ${sentence(second)}`;
}

function cleanAnswers(answers: Answers): Answers {
  const clean = (list: string[] | undefined) => [
    ...new Set((list ?? []).map((item) => item.trim()).filter(Boolean)),
  ];
  return {
    skills: clean(answers.skills).slice(0, 3),
    experience: clean(answers.experience),
    story: (answers.story ?? "").trim().slice(0, MAX_STORY_LENGTH),
  };
}

const maxWeight = (links: OptionLink[] | undefined) =>
  Math.max(0, ...(links ?? []).map((l) => l.weight));

type Linked = { option: string; weight: number };
function linkedTo(
  table: Record<string, OptionLink[]>,
  options: string[],
  roleId: string,
): Linked[] {
  return options
    .flatMap((option) => {
      const link = table[option]?.find((l) => l.role === roleId);
      return link ? [{ option, weight: link.weight }] : [];
    })
    .sort((a, b) => b.weight - a.weight);
}

type Scored = {
  role: RoleData;
  score: number;
  optionScore: number;
  skills: Linked[];
  experience: Linked[];
  story: StoryMatch;
};

/** Synchronous core of the matcher; getResult wraps it with the analysis delay. */
export function matchAnswers(input: Answers): MentorResult {
  const answers = cleanAnswers(input);
  if (!answers.skills.length && !answers.experience.length && !answers.story) {
    return { status: "no_match", roles: [], closest_field: null };
  }

  const words = storyWords(answers.story);
  const scored: Scored[] = ROLES.map((role) => {
    const skills = linkedTo(SKILL_LINKS, answers.skills, role.id);
    const experience = linkedTo(EXPERIENCE_LINKS, answers.experience, role.id);
    const story = matchStory(words, role.id);
    const optionScore = [...skills, ...experience].reduce((sum, l) => sum + l.weight, 0);
    return { role, score: optionScore + story.bonus, optionScore, skills, experience, story };
  });
  // Stable sort: ties fall back to option score, then roles.json order.
  scored.sort((a, b) => b.score - a.score || b.optionScore - a.optionScore);

  // 100% = the best score any role could reach with these exact answers: the strongest
  // link of every chosen option, plus the largest story bonus this story actually earned.
  const bestPossible =
    answers.skills.reduce((sum, o) => sum + maxWeight(SKILL_LINKS[o]), 0) +
    answers.experience.reduce((sum, o) => sum + maxWeight(EXPERIENCE_LINKS[o]), 0) +
    Math.max(0, ...scored.map((s) => s.story.bonus));
  const storyCounted = scored.some((s) => s.story.bonus > 0);
  const cap = answers.skills.length === 1 && !storyCounted ? THIN_ANSWERS_MAX_MATCH : MAX_MATCH;
  const percent = (score: number) =>
    bestPossible > 0 ? Math.min(cap, Math.round((score / bestPossible) * 100)) : 0;

  const best = scored[0];
  if (!best || best.score === 0 || percent(best.score) < NO_MATCH_BELOW) {
    return {
      status: "no_match",
      roles: [],
      closest_field: best && best.score > 0 ? best.role.field : null,
    };
  }

  // Only roles at 50%+ are shown, so the list can be shorter than 3.
  const top = scored.slice(0, 3).filter((s) => percent(s.score) >= NO_MATCH_BELOW);

  // Each role quotes a part of the story no higher-ranked role already quoted;
  // if every candidate quote is taken, that role gets no quote.
  const usedQuotes = new Set<string>();
  const quoteFor = (s: Scored): string | null => {
    for (const index of s.story.indexes) {
      const quote = quoteAt(words, index);
      if (quote && !usedQuotes.has(quote)) {
        usedQuotes.add(quote);
        return quote;
      }
    }
    return null;
  };

  return {
    status: "ok",
    closest_field: null,
    roles: top.map((s) => ({
      id: s.role.id,
      name_ar: s.role.name_ar,
      match: percent(s.score),
      skills: [...s.role.core_skills],
      why: buildWhy(
        s.role,
        s.skills.map((l) => l.option),
        s.experience.map((l) => l.option),
        quoteFor(s),
      ),
      plan: s.role.first_steps.map((step) => ({ ...step })),
    })),
  };
}
