import { createFileRoute } from "@tanstack/react-router";
import { MentorJourney } from "@/components/midmar/mentor-journey";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مِضمار | لكل مهارةٍ ميدان" },
      { name: "description", content: "اكتشف ميدانك في الإيسبورت السعودي، والأدوار التي تناسب مهاراتك وخطتك للبداية مع مِضمار." },
      { property: "og:title", content: "مِضمار | لكل مهارةٍ ميدان" },
      { property: "og:description", content: "اكتشف دورك في الإيسبورت السعودي وخطتك للبداية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <MentorJourney />;
}
