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

export const SKILLS = ["التنظيم والتخطيط", "التواصل", "الكتابة", "التحليل", "التصميم", "البرمجة", "التفاوض", "أخرى"];
export const EXPERIENCES = ["مشاريع", "ما عندي خبرة للحين", "أخرى", "تطوع", "تدريب"];
export const MAX_STORY_LENGTH = 500;
export const ANALYSIS_TIMEOUT = 25_000;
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

// The only data boundary. Replace this implementation with an API call,
// preserving the response contract and the caller's timeout handling.
export async function getResult(answers: Answers): Promise<MentorResult> {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  if (answers.story.includes("تجربة-بدون-تطابق")) {
    return { status: "no_match", roles: [], closest_field: "الإبداع والمحتوى" };
  }
  return {
    status: "ok",
    closest_field: null,
    roles: [
      {
        id: "graphic-designer",
        name_ar: "مصمم جرافيك للفرق",
        match: 82,
        skills: ["فيقما", "هويات بصرية", "سرعة التنفيذ"],
        why: "قلت «أحب أصمم بوسترات»، وهذا قلب الدور.",
        plan: [{ title: "صمم ٣ بوسترات مباريات", detail: "لفريق سعودي تحبه", time: "أسبوع" }],
      },
      {
        id: "tournament-coordinator",
        name_ar: "منسق عمليات بطولات",
        match: 76,
        skills: ["التنظيم والتخطيط", "التواصل", "سرعة التنفيذ"],
        why: "قلت إنك مسكت الجدول والتواصل مع المشاركين، وهذا شغل منسق عمليات بطولات.",
        plan: [{ title: "خطة إدارة فريق لبطولة مجتمعية", detail: "اختر بطولة مجتمعية صغيرة، واكتب جدول المباريات وخطة التواصل مع الفرق.", time: "أسبوع" }],
      },
      {
        id: "partnerships-coordinator",
        name_ar: "مسؤول شراكات ورعايات",
        match: 71,
        skills: ["التفاوض", "التواصل", "كتابة العروض"],
        why: "قدرتك على التواصل والتفاوض تساعدك تبني علاقات مع العلامات التجارية وتجهز عروض رعاية للفرق والبطولات.",
        plan: [{ title: "جهز عرض رعاية لفريق", detail: "اختر فريق سعودي تحبه، وجهز عرض مختصر لشريك يناسبه.", time: "أسبوع" }],
      },
    ],
  };
}