export type WorkCategory =
  | "All"
  | "Reels & Social"
  | "Brand & Ads"
  | "Podcast"
  | "Motion & CGI"
  | "Trailers";

export interface ServiceItem {
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<WorkCategory, "All">;
  subtitle: string;
  description: string;
  scope: string[];
  metric?: string;
  folderLabel: string;
  href: string;
  poster: string;
  previewVideo: string;
  orientation: "portrait" | "landscape";
  sourceName: string;
}

export const STUDIO = {
  name: "Design Hall Studio",
  shortName: "Design Hall",
  tagline: "Content. Creativity. Results.",
  subline:
    "Video Production · AI-Powered Content · Motion Graphics · Social Media Content",
  founder: "Utkarsh Agrawal",
  founderRole: "Co-Founder",
  email: "designhallstudio22@gmail.com",
  instagram: "https://www.instagram.com/designhallstudio",
  instagramHandle: "@designhallstudio",
  linkedin: "https://www.linkedin.com/company/design-hall-studio/",
  portfolioDrive:
    "https://drive.google.com/drive/folders/14fxKYEGmFV_K-YF6NAvFjTp71_kJ5aVZ?usp=drive_link",
  team: "6–7 Creative Professionals",
  location: "Remote",
  philosophy: "Create. Engage. Grow.",
};

export const SERVICES: ServiceItem[] = [
  {
    index: "01",
    title: "Video Production & Editing",
    summary:
      "Rhythm-driven editing engineered for audience retention across short and long-form channels.",
    deliverables: ["Reels & Shorts", "Long-form Videos", "YouTube Content"],
  },
  {
    index: "02",
    title: "Podcast Production",
    summary:
      "Turning long-form conversations into crisp, authoritative audio and multi-platform video clips.",
    deliverables: [
      "Audio Editing",
      "Video Podcast Editing",
      "Social Content Repurposing",
    ],
  },
  {
    index: "03",
    title: "Creative & Advertising",
    summary:
      "Campaign-ready promotional edits and visual motion systems built to command attention.",
    deliverables: [
      "Promotional Videos",
      "Advertisement Creatives",
      "Motion Graphics",
      "Logo Animation",
    ],
  },
  {
    index: "04",
    title: "Design & Social Media",
    summary:
      "Cohesive visual language for feeds, launches, and evergreen brand storytelling.",
    deliverables: ["Social Media Creatives", "Posters & Banners"],
  },
  {
    index: "05",
    title: "Emerging Content",
    summary:
      "Modern AI-powered workflows and CGI visuals that push creative concepts beyond traditional shoots.",
    deliverables: ["AI-Generated Videos", "CGI Content"],
  },
];

export const WHY_US = [
  {
    index: "01",
    title: "Fast Turnaround",
    body: "We move quickly without compromising craft or editorial precision.",
  },
  {
    index: "02",
    title: "Quality-Focused Execution",
    body: "Every cut and frame respects platform pacing, detail, and visual discipline.",
  },
  {
    index: "03",
    title: "Adaptability",
    body: "We absorb a brand’s voice, audience, and content preferences rapidly.",
  },
  {
    index: "04",
    title: "Content-First Thinking",
    body: "Every decision serves attention, clarity, and measurable engagement.",
  },
  {
    index: "05",
    title: "Long-Term Partnership",
    body: "We align deeply on creative direction before scaling output volume.",
  },
];

export const WORK_CATEGORIES: WorkCategory[] = [
  "All",
  "Reels & Social",
  "Motion & CGI",
  "Podcast",
  "Trailers",
  "Brand & Ads",
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "sample-04",
    index: "01",
    title: "Motion Reel Showcase",
    category: "Reels & Social",
    subtitle: "High-retention short-form visual edit",
    description:
      "Fast-paced short-form reel edit featuring clean retro-inspired motion graphics, punchy typography, and platform-native rhythm.",
    scope: ["Short-Form Reels", "Motion Graphics", "Social Growth"],
    folderLabel: "Reels",
    href: "https://drive.google.com/drive/folders/1mWovoxDbFDKBDCF1M7AHlr_UMp61xNt6",
    poster: "/work/sample-04.webp",
    previewVideo: "/work/sample-04.mp4",
    orientation: "portrait",
    sourceName: "Sample_04.mp4",
  },
  {
    id: "cgi-earpods",
    index: "02",
    title: "Earpods CGI Ad",
    category: "Motion & CGI",
    subtitle: "3D product reveal & dark studio lighting",
    description:
      "High-contrast CGI product advertisement crafted with precision reflections, dramatic rim lighting, and crisp macro pacing.",
    scope: ["CGI Advertisement", "3D Motion", "Product Reveal"],
    folderLabel: "CGI_Ads",
    href: "https://drive.google.com/drive/folders/1Q3Y1bEK8TpieCNsVOtu1Yh_VuGNvSSCW",
    poster: "/work/cgi-earpods.webp",
    previewVideo: "/work/cgi-earpods.mp4",
    orientation: "landscape",
    sourceName: "Earpods CGI Ad 07.mp4",
  },
  {
    id: "damini-chopra-teaser",
    index: "03",
    title: "Damini Chopra Teaser",
    category: "Podcast",
    subtitle: "High-retention podcast teaser & guest storytelling",
    description:
      "Editorial podcast teaser edit built around crisp guest pacing, kinetic headline callouts, and high-retention conversational hooks.",
    scope: ["Podcast Teaser", "Audio-Visual Edit", "Social Repurposing"],
    folderLabel: "DAMINI CHOPRA TEASER.mp4",
    href: "https://drive.google.com/file/d/1s7NDis9FobJX2VgFhvK_I5MleJbvE75J/view?usp=drivesdk",
    poster: "/work/damini-teaser.webp",
    previewVideo: "/work/damini-teaser.mp4",
    orientation: "landscape",
    sourceName: "DAMINI CHOPRA TEASER.mp4",
  },
  {
    id: "episode-01-scratch",
    index: "04",
    title: "Episode 01 Scratch",
    category: "Trailers",
    subtitle: "Cinematic narrative pacing & episodic packaging",
    description:
      "Story-driven episode cut showcasing moody atmospheric cinematography, tension building, and narrative trailer structure.",
    scope: ["AI Micro-Drama", "Episode Editing", "Trailer Packaging"],
    folderLabel: "AI Microdrama",
    href: "https://drive.google.com/drive/folders/1PWbLhKitODwiUTNk3Ylz998X-fFe_p3a",
    poster: "/work/episode-01-scratch.webp",
    previewVideo: "/work/episode-01-scratch.mp4",
    orientation: "landscape",
    sourceName: "Episode 01 Scratch",
  },
  {
    id: "yugpurush-mvdhs",
    index: "05",
    title: "Yugpurush",
    category: "Motion & CGI",
    subtitle: "AI-powered cinematic visual storytelling",
    description:
      "Epic AI-generated visual sequence blending rich lighting, dramatic character framing, and seamless motion direction.",
    scope: ["AI-Generated Video", "CGI Storytelling", "Visual Direction"],
    folderLabel: "AI Portfolio",
    href: "https://drive.google.com/drive/folders/1eLNVtL07crH6GE-dTI4NGSv8nBVND7bP",
    poster: "/work/yugpurush.webp",
    previewVideo: "/work/yugpurush.mp4",
    orientation: "landscape",
    sourceName: "Yugpurush_MVDHS.mp4",
  },
  {
    id: "final-trailer",
    index: "06",
    title: "Deal Toh Pagal Hai",
    category: "Trailers",
    subtitle: "Launch trailer editing & rhythmic cuts",
    description:
      "Full vertical launch trailer cut built to introduce characters fast, sustain momentum, and drive episodic viewer curiosity.",
    scope: ["Launch Trailer", "Story Editing", "Vertical Format"],
    folderLabel: "Teaser",
    href: "https://drive.google.com/drive/folders/1EOMawL7OGzaS2w-uKvFNCaBmPz3Mzlnm",
    poster: "/work/final-trailer.webp",
    previewVideo: "/work/final-trailer.mp4",
    orientation: "portrait",
    sourceName: "Deal Toh Pagal Hai Final Trailer.mp4",
  },
  {
    id: "reel-dilluminati",
    index: "07",
    title: "Dil-Luminati Reel",
    category: "Reels & Social",
    subtitle: "Storytelling-led motion graphics & pop-culture edit",
    description:
      "Fast-paced creator reel combining kinetic visual overlays, ticket callout graphics, and retention-driven pacing.",
    scope: ["Creator Reel", "Motion Overlays", "Sound Design"],
    folderLabel: "Reels",
    href: "https://drive.google.com/drive/folders/1mWovoxDbFDKBDCF1M7AHlr_UMp61xNt6",
    poster: "/work/reel-dilluminati.webp",
    previewVideo: "/work/reel-dilluminati.mp4",
    orientation: "portrait",
    sourceName: "Dil-luminati Reel Sample.mp4",
  },
  {
    id: "brand-social-reels",
    index: "08",
    title: "You Look Better Than Ranveer Singh",
    category: "Brand & Ads",
    subtitle: "Split-screen conversational reel & styled captions",
    description:
      "High-engagement split-screen reel editing with dynamic typography, punchy cuts, and natural comedic timing alongside studio brand work for Fevicol, Whitix, Hansaplast, Chheda, and Story TV.",
    scope: ["Brand Reels", "Split-Screen Edit", "Caption Systems"],
    folderLabel: "You Look Better Than Ranveer Singh (reel_11).mp4",
    href: "https://drive.google.com/file/d/1PrTVK08Cw85i5J_qvsvDl_tHulXRh7Xg/view?usp=drivesdk",
    poster: "/work/ranveer-reel11.webp",
    previewVideo: "/work/ranveer-reel11.mp4",
    orientation: "portrait",
    sourceName: "You Look Better Than Ranveer Singh (reel_11).mp4",
  },
];

export const ADDITIONAL_CLIENTS = [
  "Fevicol",
  "Whitix",
  "Hansaplast",
  "Chheda",
  "Story TV",
  "YouTube Creators",
];

export const PROCESS_STEPS = [
  {
    index: "01",
    title: "Understand First",
    description:
      "We invest time learning your audience, brand voice, and content expectations before scaling production.",
  },
  {
    index: "02",
    title: "Paid Trial Approach",
    description:
      "For long-term partnerships, we often begin with a short paid trial period to align on quality, style, and workflow.",
  },
  {
    index: "03",
    title: "Fast Adaptation",
    description:
      "We iterate swiftly around feedback, platform shifts, and real audience response.",
  },
  {
    index: "04",
    title: "Consistent Execution",
    description:
      "Structured systems let us maintain visual discipline while delivering content at scale.",
  },
];

export const DRIVE_ARCHIVES = [
  {
    name: "AI Microdrama",
    href: "https://drive.google.com/drive/folders/1PWbLhKitODwiUTNk3Ylz998X-fFe_p3a",
  },
  {
    name: "AI Portfolio",
    href: "https://drive.google.com/drive/folders/1eLNVtL07crH6GE-dTI4NGSv8nBVND7bP",
  },
  {
    name: "Branding",
    href: "https://drive.google.com/drive/folders/1tw2nJnCQxwvaN1bJ8YeMyC8u-bN0WYGD",
  },
  {
    name: "CGI_Ads",
    href: "https://drive.google.com/drive/folders/1Q3Y1bEK8TpieCNsVOtu1Yh_VuGNvSSCW",
  },
  {
    name: "Reels",
    href: "https://drive.google.com/drive/folders/1mWovoxDbFDKBDCF1M7AHlr_UMp61xNt6",
  },
  {
    name: "Teaser",
    href: "https://drive.google.com/drive/folders/1EOMawL7OGzaS2w-uKvFNCaBmPz3Mzlnm",
  },
];
