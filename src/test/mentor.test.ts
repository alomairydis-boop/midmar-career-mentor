import { afterEach, describe, expect, it, vi } from "vitest";
import { ANALYSIS_TIMEOUT, MAX_STORY_LENGTH, emptyAnswers, getResult, toggleExperience, toggleSkill } from "@/lib/mentor";

afterEach(() => vi.useRealTimers());

describe("MIDMAR answer and result rules", () => {
  it("allows no more than three skills", () => {
    expect(toggleSkill(["التنظيم والتخطيط", "التواصل", "الكتابة"], "التصميم")).toEqual(["التنظيم والتخطيط", "التواصل", "الكتابة"]);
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
    expect(toggleExperience(["مشاريع", "تطوع"], "ما عندي خبرة للحين")).toEqual(["ما عندي خبرة للحين"]);
    expect(toggleExperience(["ما عندي خبرة للحين"], "تدريب")).toEqual(["تدريب"]);
  });
  it("returns the exact no-match contract for the supplied test story", async () => {
    vi.useFakeTimers();
    const response = getResult({ ...emptyAnswers(), story: "قصتي تجربة-بدون-تطابق" });
    await vi.advanceTimersByTimeAsync(2000);
    expect(await response).toEqual({ status: "no_match", roles: [], closest_field: "الإبداع والمحتوى" });
  });
  it("waits 2 seconds and returns three roles with the supplied first role", async () => {
    vi.useFakeTimers();
    let complete = false;
    const response = getResult(emptyAnswers()).then((value) => { complete = true; return value; });
    await vi.advanceTimersByTimeAsync(1999);
    expect(complete).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const result = await response;
    expect(result.status).toBe("ok");
    expect(result.closest_field).toBeNull();
    expect(result.roles).toHaveLength(3);
    expect(result.roles[0]).toEqual({
      id: "graphic-designer", name_ar: "مصمم جرافيك للفرق", match: 82,
      skills: ["فيقما", "هويات بصرية", "سرعة التنفيذ"],
      why: "قلت «أحب أصمم بوسترات»، وهذا قلب الدور.",
      plan: [{ title: "صمم ٣ بوسترات مباريات", detail: "لفريق سعودي تحبه", time: "أسبوع" }],
    });
  });
});