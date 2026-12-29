import type { SiteConfig } from "@/types";

export const site: SiteConfig = {
  name: "Vidyashankar Yadav",
  firstName: "Vidyashankar",
  lastName: "Yadav",
  roles: ["Full Stack Developer", "AI Engineer", "Software Engineer"],
  location: "India",
  eyebrow: "Full Stack Engineer | AI Engineer",
  headline: "Engineering the Future of Digital Experiences.",
  intro:
    "I'm Vidyashankar Yadav, a Full Stack Developer and AI-focused Software Engineer building scalable applications, intelligent systems and production-ready software solutions.",

  // status: "neutral" | "open" | "limited" | "closed"
  availability: { status: "neutral", label: "Building from India" },

  // Not shown on the site. Used only as the person image in structured data.
  portrait: {
    src: "/images/profile.webp",
    srcSmall: "/images/profile-480.webp",
    alt: "Vidyashankar Yadav, wearing a light grey blazer over a striped shirt, photographed outdoors",
    width: 761,
    height: 1015,
  },

  // PLACEHOLDER: add the PDF to public/resume and set available: true.
  resume: { path: "/resume/vidyashankar-yadav-resume.pdf", available: false },

  // PLACEHOLDER: the address you want published, e.g. "hello@yourdomain.com".
  email: null,

  social: {
    github: "https://github.com/Vidyashankar5077",
    // PLACEHOLDER: full LinkedIn profile URL.
    linkedin: null,
  },

  showPlaceholders: false,
};
