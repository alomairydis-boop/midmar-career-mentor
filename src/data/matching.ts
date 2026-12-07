// Maps each answer option on the question screens to the roles it points to.
// Every link is justified only by the role's core_skills, fits_backgrounds or signals
// in roles.json; `basis` quotes the text it rests on.
//
// Weight rule:
//   3 = a core skill (or an exact signal) names this ability directly and it is central to the role
//   2 = a core skill names it partly, or a signal names it
//   1 = indirect: a background, or a side part of a core skill/signal
// Options with no entry ([]) are neutral: nothing in roles.json supports a link.

export type Weight = 1 | 2 | 3;
export type OptionLink = { role: string; weight: Weight; basis: string };

export const SKILL_LINKS: Record<string, OptionLink[]> = {
  "التنظيم والتخطيط": [
    { role: "esports-team-manager", weight: 3, basis: "core: التنظيم وإدارة الجداول" },
    { role: "esports-event-operations", weight: 3, basis: "core: إدارة المشاريع والجداول الزمنية" },
    { role: "esports-player-relations", weight: 3, basis: "core: التنظيم والتنسيق اللوجستي" },
    {
      role: "esports-broadcast-producer",
      weight: 3,
      basis: "core: كتابة جدول البث وإدارة الوقت · signal: يحب ينظم ويوزع الأدوار",
    },
    {
      role: "esports-social-media-manager",
      weight: 2,
      basis: "core: تخطيط المحتوى · signal: منظم ويحب الجداول",
    },
    { role: "esports-marketing-campaigns", weight: 2, basis: "core: تخطيط الحملات وتحديد الجمهور" },
    { role: "esports-community-manager", weight: 2, basis: "core: تنظيم الفعاليات الأونلاين" },
  ],
  التواصل: [
    { role: "esports-community-manager", weight: 3, basis: "core: التواصل وبناء العلاقات" },
    { role: "esports-player-relations", weight: 3, basis: "core: التواصل وخدمة الأشخاص" },
    { role: "esports-team-manager", weight: 3, basis: "core: التواصل والتفاوض" },
    { role: "esports-coach", weight: 3, basis: "core: التواصل وإدارة الأشخاص" },
    {
      role: "esports-host",
      weight: 3,
      basis: "core: إدارة الحوار وطرح الأسئلة · signal: مرتاح يتكلم قدام الناس",
    },
    { role: "tournament-admin-referee", weight: 3, basis: "core: التواصل الهادئ مع اللاعبين" },
    {
      role: "esports-caster",
      weight: 2,
      basis: "core: الإلقاء والتحكم بالصوت · signal: صوته واضح ويحب الكلام",
    },
    {
      role: "esports-sponsorship-sales",
      weight: 2,
      basis: "core: بناء علاقات مع الشركات والوكالات",
    },
    {
      role: "esports-content-editor",
      weight: 2,
      basis: "core: إجراء المقابلات · signal: يحب يسأل الناس ويسمع قصصهم",
    },
    { role: "esports-content-creator", weight: 1, basis: "core: الحضور أمام الكاميرا أو بالصوت" },
    {
      role: "esports-social-media-manager",
      weight: 1,
      basis: "core: التنسيق مع المصممين والمونتيرية",
    },
    { role: "esports-event-operations", weight: 1, basis: "core: التنسيق مع الموردين والفرق" },
    { role: "esports-observer", weight: 1, basis: "core: التنسيق اللحظي مع فريق الإنتاج" },
    { role: "esports-broadcast-technician", weight: 1, basis: "core: التنسيق مع فريق الإنتاج" },
  ],
  الكتابة: [
    { role: "esports-content-editor", weight: 3, basis: "core: الكتابة والتحرير بالعربي" },
    { role: "esports-content-creator", weight: 3, basis: "core: كتابة الأفكار والسكربتات" },
    {
      role: "esports-social-media-manager",
      weight: 3,
      basis: "core: تخطيط المحتوى وكتابة المنشورات",
    },
    { role: "esports-sponsorship-sales", weight: 2, basis: "core: كتابة عروض الرعاية" },
    { role: "esports-broadcast-producer", weight: 1, basis: "core: كتابة جدول البث" },
    { role: "esports-marketing-campaigns", weight: 1, basis: "core: تكييف الرسائل للسوق المحلي" },
  ],
  التحليل: [
    {
      role: "esports-data-analyst",
      weight: 3,
      basis: "core: تحليل البيانات · signal: يحب الأرقام ويسأل «ليش؟»",
    },
    { role: "esports-marketing-campaigns", weight: 2, basis: "core: قراءة المؤشرات وتحسين الأداء" },
    { role: "esports-coach", weight: 3, basis: "core: مراجعة المباريات وبناء خطط التطوير" },
    {
      role: "esports-social-media-manager",
      weight: 1,
      basis: "core: متابعة المؤشرات · signal: يحب الأرقام والتحليلات",
    },
    { role: "esports-observer", weight: 2, basis: "core: قراءة اللعب وتوقع الأحداث" },
    {
      role: "esports-content-creator",
      weight: 1,
      basis: "core: قراءة أرقام المنصات · signal: يحلل ليش بعض صناع المحتوى ينجحون",
    },
    { role: "esports-sponsorship-sales", weight: 1, basis: "signal: يجمع بين الأرقام والعلاقات" },
    { role: "esports-content-editor", weight: 1, basis: "core: البحث والتحقق من المعلومات" },
  ],
  التصميم: [
    {
      role: "esports-graphic-designer",
      weight: 3,
      basis: "core: أساسيات التصميم · fits: التصميم الجرافيكي",
    },
    { role: "esports-video-editor", weight: 3, basis: "fits: التصميم · core: اختيار اللقطات" },
    { role: "esports-social-media-manager", weight: 2, basis: "core: التنسيق مع المصممين" },
    {
      role: "esports-broadcast-producer",
      weight: 1,
      basis: "core: فهم أساسيات الصوت والصورة والجرافيك",
    },
    // esports-broadcast-developer removed (was 1): its link was only a signal about noticing
    // on-screen graphics; design should point to video editor and social media first.
  ],
  البرمجة: [
    { role: "esports-broadcast-developer", weight: 3, basis: "core: برمجة الويب" },
    { role: "esports-data-analyst", weight: 3, basis: "core: تحليل البيانات بلغة SQL وبايثون" },
    {
      role: "esports-broadcast-technician",
      weight: 1,
      basis: "fits: علوم الحاسب / تقنية المعلومات",
    },
    { role: "esports-observer", weight: 1, basis: "fits: علوم الحاسب وتقنية المعلومات" },
  ],
  التفاوض: [
    { role: "esports-sponsorship-sales", weight: 3, basis: "core: التفاوض والإقناع" },
    { role: "esports-team-manager", weight: 3, basis: "core: التواصل والتفاوض" },
    {
      role: "esports-event-operations",
      weight: 1,
      basis: "core: التنسيق مع الموردين · إدارة الميزانية",
    },
    { role: "tournament-admin-referee", weight: 1, basis: "signal: هادئ في النقاش" },
  ],
  أخرى: [],
};

export const EXPERIENCE_LINKS: Record<string, OptionLink[]> = {
  مشاريع: [
    { role: "esports-graphic-designer", weight: 2, basis: "signal: عنده ملف أعمال ولو بسيط" },
    {
      role: "esports-broadcast-developer",
      weight: 2,
      basis: "signal: برمج مشروعًا أو بوتًا ولو بسيط",
    },
    { role: "esports-video-editor", weight: 1, basis: "signal: يمنتج مقاطع لنفسه أو لأصحابه" },
    {
      role: "esports-content-creator",
      weight: 1,
      basis: "signal: عنده حساب ينشر فيه ولو بشكل متقطع",
    },
    { role: "esports-data-analyst", weight: 1, basis: "signal: جرّب بايثون أو SQL" },
  ],
  تطوع: [
    { role: "esports-event-operations", weight: 3, basis: "signal: تطوع قبل في فعاليات" },
    {
      role: "esports-player-relations",
      weight: 2,
      basis: "signal: يهتم براحة الناس في الطلعات والفعاليات",
    },
    { role: "esports-host", weight: 2, basis: "signal: قدّم فعاليات أو إذاعة مدرسية أو جامعية" },
    {
      role: "esports-community-manager",
      weight: 1,
      basis: "signal: يحب يجمع الناس وينظم لهم أشياء",
    },
  ],
  // Treated as general hands-on experience (approved): weight 1 on roles whose
  // signals describe having already done practical work.
  تدريب: [
    { role: "esports-event-operations", weight: 1, basis: "signal: تطوع قبل في فعاليات" },
    { role: "tournament-admin-referee", weight: 1, basis: "signal: شارك في بطولات ويعرف مشاكلها" },
    { role: "esports-host", weight: 1, basis: "signal: قدّم فعاليات أو إذاعة مدرسية أو جامعية" },
    { role: "esports-broadcast-technician", weight: 1, basis: "signal: جرّب برامج البث المجانية" },
    { role: "esports-data-analyst", weight: 1, basis: "signal: جرّب بايثون أو SQL" },
    { role: "esports-video-editor", weight: 1, basis: "signal: يمنتج مقاطع لنفسه أو لأصحابه" },
  ],
  "ما عندي خبرة للحين": [],
  أخرى: [],
};
