import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ANALYSIS_DELAY,
  ANALYSIS_TIMEOUT,
  MAX_STORY_LENGTH,
  emptyAnswers,
  getResult,
  matchAnswers,
  normalizeArabic,
  toggleExperience,
  toggleSkill,
} from "@/lib/mentor";
import { EXPERIENCE_LINKS, SKILL_LINKS } from "@/data/matching";
import { ROLES, validateRoles } from "@/data/roles";

afterEach(() => vi.useRealTimers());

describe("MIDMAR answer and result rules", () => {
  it("allows no more than three skills", () => {
    expect(toggleSkill(["التنظيم والتخطيط", "التواصل", "الكتابة"], "التصميم")).toEqual([
      "التنظيم والتخطيط",
      "التواصل",
      "الكتابة",
    ]);
  });
  it("allows a selected skill to be removed", () => {
    expect(toggleSkill(["التواصل", "الكتابة"], "التواصل")).toEqual(["الكتابة"]);
  });
  it("limits optional stories to 500 characters", () => {
    expect(MAX_STORY_LENGTH).toBe(500);
  });
  it("uses a 25-second analysis deadline", () => {
    expect(ANALYSIS_TIMEOUT).toBe(25000);
  });
  it("clears all answers when restarting", () => {
    expect(emptyAnswers()).toEqual({ skills: [], experience: [], story: "" });
  });
  it("makes no experience mutually exclusive with actual experience", () => {
    expect(toggleExperience(["مشاريع", "تطوع"], "ما عندي خبرة للحين")).toEqual([
      "ما عندي خبرة للحين",
    ]);
    expect(toggleExperience(["ما عندي خبرة للحين"], "تدريب")).toEqual(["تدريب"]);
  });
  it("waits about 1.5 seconds before resolving", async () => {
    vi.useFakeTimers();
    let complete = false;
    const response = getResult({ skills: ["التصميم"], experience: ["مشاريع"], story: "" }).then(
      (value) => {
        complete = true;
        return value;
      },
    );
    await vi.advanceTimersByTimeAsync(ANALYSIS_DELAY - 1);
    expect(complete).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect((await response).status).toBe("ok");
  });
  it("returns no_match with a null field for empty answers", () => {
    expect(matchAnswers(emptyAnswers())).toEqual({
      status: "no_match",
      roles: [],
      closest_field: null,
    });
    expect(matchAnswers({ skills: ["  "], experience: [], story: "   " })).toEqual({
      status: "no_match",
      roles: [],
      closest_field: null,
    });
  });
  it("returns no_match with the closest field when the best fit is below 50%", () => {
    const result = matchAnswers({
      skills: ["البرمجة", "التصميم", "التفاوض"],
      experience: ["ما عندي خبرة للحين"],
      story: "",
    });
    expect(result.status).toBe("no_match");
    expect(result.roles).toEqual([]);
    expect(result.closest_field).toBe("الإبداع والمحتوى");
  });
  it("caps the match at 70% for one skill and no story", () => {
    const result = matchAnswers({ skills: ["التصميم"], experience: ["مشاريع"], story: "" });
    expect(result.status).toBe("ok");
    expect(Math.max(...result.roles.map((r) => r.match))).toBeLessThanOrEqual(70);
  });
  it("only returns roles at 50% or more", () => {
    const result = matchAnswers({
      skills: ["التحليل", "التواصل"],
      experience: ["أخرى"],
      story: "كنت لاعب تنافسي وقائد فريقي، وأحب أراجع المباريات وأشرح لأصحابي وش غلطوا.",
    });
    expect(result.roles.length).toBeGreaterThan(0);
    for (const role of result.roles) expect(role.match).toBeGreaterThanOrEqual(50);
  });
  it("matches story words against fits_backgrounds (law → referee)", () => {
    const result = matchAnswers({
      skills: ["التحليل", "الكتابة", "التواصل"],
      experience: ["ما عندي خبرة للحين"],
      story: "طالب قانون، أقرأ قوانين البطولات وأحب العدالة بين اللاعبين.",
    });
    expect(result.roles.map((r) => r.id)).toContain("tournament-admin-referee");
  });
  it("never repeats the same quote across roles", () => {
    const result = matchAnswers({
      skills: ["التواصل"],
      experience: ["تطوع"],
      story: "صوتي واضح وقدّمت فعاليات الجامعة أكثر من مرة، وما أرتبك قدام الجمهور.",
    });
    const quotes = result.roles.map((r) => r.why.match(/«(.+?)»/)?.[1]).filter(Boolean);
    expect(new Set(quotes).size).toBe(quotes.length);
  });
  it("ranks top 3 roles with data from roles.json and caps the match at 92", () => {
    const result = matchAnswers({
      skills: ["التصميم"],
      experience: ["مشاريع"],
      story: "صممت بوسترات لفريق أصحابي",
    });
    expect(result.status).toBe("ok");
    expect(result.closest_field).toBeNull();
    expect(result.roles.length).toBeLessThanOrEqual(3);
    const [first] = result.roles;
    const source = ROLES.find((role) => role.id === "esports-graphic-designer")!;
    expect(first?.id).toBe(source.id);
    expect(first?.match).toBe(92);
    expect(first?.skills).toEqual(source.core_skills);
    expect(first?.plan).toEqual(source.first_steps);
    expect(Object.keys(first ?? {}).sort()).toEqual([
      "id",
      "match",
      "name_ar",
      "plan",
      "skills",
      "why",
    ]);
    for (let i = 1; i < result.roles.length; i++)
      expect(result.roles[i]!.match).toBeLessThanOrEqual(result.roles[i - 1]!.match);
  });
  it("quotes only the user's own words, and nothing without a story match", () => {
    const story = "صممت بوسترات لفريق أصحابي في الجامعة";
    const withStory = matchAnswers({ skills: ["التصميم"], experience: [], story });
    const quote = withStory.roles[0]?.why.match(/«(.+?)»/)?.[1];
    expect(quote).toBeDefined();
    expect(story.includes(quote!)).toBe(true);
    expect(quote!.split(" ").length).toBeLessThanOrEqual(6);
    const noStory = matchAnswers({ skills: ["التصميم"], experience: [], story: "" });
    expect(noStory.roles[0]?.why).not.toMatch(/«/);
  });
  it("normalizes Arabic letters and tashkeel", () => {
    expect(normalizeArabic("أإآ مدرسة مستشفى كَتَبَ")).toBe("ااا مدرسه مستشفي كتب");
  });
  it("no longer honours the old test keyword", () => {
    const result = matchAnswers({
      skills: ["التصميم"],
      experience: ["مشاريع"],
      story: "تجربة-بدون-تطابق",
    });
    expect(result.status).toBe("ok");
  });
});

describe("roles.json", () => {
  it("has unique ids and no empty fields", () => {
    expect(validateRoles(ROLES)).toEqual([]);
  });
  it("matching.ts only points to existing roles", () => {
    const ids = new Set(ROLES.map((role) => role.id));
    for (const links of [...Object.values(SKILL_LINKS), ...Object.values(EXPERIENCE_LINKS)]) {
      for (const link of links) expect(ids.has(link.role)).toBe(true);
    }
  });
});
