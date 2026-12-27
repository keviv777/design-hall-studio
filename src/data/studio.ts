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
    id: "fevicol-nfu-ad",
    index: "04",
    title: "Fevicol NFU Advertisement Reel",
    category: "Brand & Ads",
    subtitle: "Jingle-led brand commercial & social ad edit",
    description:
      "Playful, jingle-driven promotional advertisement reel for Fevicol Nail Free Ultra combining punchy typography, comedic pacing, and crisp product packshot integration.",
    scope: ["Brand Advertising", "Jingle Reel", "Product Integration"],
    metric: "Fevicol",
    folderLabel: "Fevicol NFU - Advertisement Jingle Export 1.mp4",
    href: "https://drive.google.com/file/d/1A-UHw75gc4PtGNCRLa405eHNcn7WhM5-/view?usp=drivesdk",
    poster: "/work/fevicol-nfu.webp",
    previewVideo: "/work/fevicol-nfu.mp4",
    orientation: "portrait",
    sourceName: "Fevicol NFU - Advertisement Jingle Export 1.mp4",
  },
  {
    id: "episode-01-scratch",
    index: "05",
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
    index: "06",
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
    id: "arpit-negotiation-secret",
    index: "07",
    title: "Negotiation Secret",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "High-retention vertical podcast highlight blending cinematic B-roll cutaways, sharp pacing, and bold caption emphasis.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "B-Roll Edit"],
    folderLabel: "Negotiation Secret (REEL_07_FINAL).mp4",
    href: "https://drive.google.com/file/d/1e-xgoQ0cLb1dAX5SOd9ZEoHRIeaxdxSP/view?usp=drivesdk",
    poster: "/work/arpit-negotiation.webp",
    previewVideo: "/work/arpit-negotiation.mp4",
    orientation: "portrait",
    sourceName: "Negotiation Secret (REEL_07_FINAL).mp4",
  },
  {
    id: "arpit-best-parenting",
    index: "08",
    title: "The Best Parenting Advice",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "Guest-focused vertical podcast reel crafted for emotional clarity, clean subtitle hierarchy, and shareable short-form pacing.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Caption Design"],
    folderLabel: "The Best Parenting Advice (REEL_10_FINAL).mp4",
    href: "https://drive.google.com/file/d/1TKbauwFrmlrorVmZFrICw1xptXB2QWbP/view?usp=drivesdk",
    poster: "/work/arpit-parenting.webp",
    previewVideo: "/work/arpit-parenting.mp4",
    orientation: "portrait",
    sourceName: "The Best Parenting Advice (REEL_10_FINAL).mp4",
  },
  {
    id: "arpit-never-eat-bed",
    index: "09",
    title: "Never Eat Right Before Bed!",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "Direct-to-camera insight reel engineered with punchy hook typography and crisp conversational rhythm for high watch-through.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Hook Optimization"],
    folderLabel: "Never Eat Right Before Bed! (REEL_01_FINAL).mp4",
    href: "https://drive.google.com/file/d/112NY0veUzI5e7TxNyNqlTXJiGeb3ZCos/view?usp=drivesdk",
    poster: "/work/arpit-never-eat.webp",
    previewVideo: "/work/arpit-never-eat.mp4",
    orientation: "portrait",
    sourceName: "Never Eat Right Before Bed! (REEL_01_FINAL).mp4",
  },
  {
    id: "arpit-dont-take-serious",
    index: "10",
    title: "Don't Take Yourself Seriously",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "Warm storytelling reel featuring layered studio insets, editorial serif caption accents, and natural conversational timing.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Visual Insets"],
    folderLabel: "REEL_02  Don't take yourself seriously.mp4",
    href: "https://drive.google.com/file/d/1tqf1RqZmdZWjrN_ceKYWAYpin2uWbLKg/view?usp=drivesdk",
    poster: "/work/arpit-dont-take.webp",
    previewVideo: "/work/arpit-dont-take.mp4",
    orientation: "portrait",
    sourceName: "REEL_02  Don't take yourself seriously.mp4",
  },
  {
    id: "arpit-fight-battles",
    index: "11",
    title: "Fight Your Own Battles",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "High-energy guest clip with crisp speaker lower-thirds, kinetic word highlights, and tightly trimmed narrative flow.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Lower Thirds"],
    folderLabel: "Fight Your Own Battles (REEL_01).mp4",
    href: "https://drive.google.com/file/d/1AH2Ux4X4OpbU0vB0_hhJmdsIbHa0F8H4/view?usp=drivesdk",
    poster: "/work/arpit-fight-battles.webp",
    previewVideo: "/work/arpit-fight-battles.mp4",
    orientation: "portrait",
    sourceName: "Fight Your Own Battles (REEL_01).mp4",
  },
  {
    id: "arpit-why-improve",
    index: "12",
    title: "Why Most People Never Improve",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "Sharp, retention-first podcast reel distilling a standout mindset takeaway into clean captioned vertical video.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Typography Edit"],
    folderLabel: "Why Most People Never Improve (reel_09).mp4",
    href: "https://drive.google.com/file/d/1O0RdAaKncljM5TG9wOejMxs4yTKwLcJR/view?usp=drivesdk",
    poster: "/work/arpit-why-improve.webp",
    previewVideo: "/work/arpit-why-improve.mp4",
    orientation: "portrait",
    sourceName: "Why Most People Never Improve (reel_09).mp4",
  },
  {
    id: "final-trailer",
    index: "13",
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
    index: "14",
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
    index: "15",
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
  {
    id: "you-create-your-own-luck",
    index: "16",
    title: "You Create Your Own Luck",
    category: "Podcast",
    subtitle: "Dr. Arpit Sharma Podcast Reel",
    description:
      "Sharp conversational reel blending bold editorial caption emphasis, clean speaker pacing, and retention-driven framing.",
    scope: ["Dr. Arpit Sharma Podcast", "Podcast Reel", "Caption Systems"],
    folderLabel: "You Create Your Own Luck (reel_03).mp4",
    href: "https://drive.google.com/file/d/1PhE6BB3CJOHLbACkX6waIlHTGkLpZv12/view?usp=sharing",
    poster: "/work/create-own-luck.webp",
    previewVideo: "/work/create-own-luck.mp4",
    orientation: "portrait",
    sourceName: "You Create Your Own Luck (reel_03).mp4",
  },
  {
    id: "opc-20-salary-rule",
    index: "17",
    title: "20% Salary Rule",
    category: "Podcast",
    subtitle: "OPC Podcast Reel · Personal Finance",
    description:
      "Clean finance podcast reel combining punchy red title headers, animated chart inserts, and high-retention subtitle pacing.",
    scope: ["OPC Podcast", "Finance Reel", "Motion Inserts"],
    folderLabel: "20% salary Rule_v06.mp4",
    href: "https://drive.google.com/file/d/1Z6GLIPBi2P_5Mw6_Z3M1b-VsBjLAJzKA/view?usp=drivesdk",
    poster: "/work/opc-salary-rule.webp",
    previewVideo: "/work/opc-salary-rule.mp4",
    orientation: "portrait",
    sourceName: "20% salary Rule_v06.mp4",
  },
  {
    id: "opc-ai-agents-investing",
    index: "18",
    title: "AI Agents in Investing",
    category: "Podcast",
    subtitle: "OPC Podcast Reel · AI & Markets",
    description:
      "Focused business podcast cut highlighting AI automation insights with crisp studio color grading and dynamic captions.",
    scope: ["OPC Podcast", "Podcast Reel", "Caption Design"],
    folderLabel: "AI agents in Investing_v04.mp4",
    href: "https://drive.google.com/file/d/1GfZLwR63tta1lYLQifuhm_5GZI07c1P4/view?usp=drivesdk",
    poster: "/work/opc-ai-agents.webp",
    previewVideo: "/work/opc-ai-agents.mp4",
    orientation: "portrait",
    sourceName: "AI agents in Investing_v04.mp4",
  },
  {
    id: "opc-buying-gold-mistake",
    index: "19",
    title: "Buying Gold — Do This Instead",
    category: "Podcast",
    subtitle: "OPC Podcast Reel · Split-Screen Edit",
    description:
      "High-retention split-screen podcast edit pairing market data charts, tight conversational cuts, and bold title framing.",
    scope: ["OPC Podcast", "Split-Screen Edit", "Data Visuals"],
    folderLabel: "Buying Gold - Mistake_v03.mp4",
    href: "https://drive.google.com/file/d/1h0jPjQFvnXk-FdTfsybCrc7t5AVq0XK9/view?usp=drivesdk",
    poster: "/work/opc-buying-gold.webp",
    previewVideo: "/work/opc-buying-gold.mp4",
    orientation: "portrait",
    sourceName: "Buying Gold - Mistake_v03.mp4",
  },
  {
    id: "opc-gold-killing-dollar",
    index: "20",
    title: "Gold Killing Dollar",
    category: "Podcast",
    subtitle: "OPC Podcast Reel · Macro Economics",
    description:
      "Insight-driven vertical podcast clip structured with immediate hook framing, clean speaker focus, and bold readable captions.",
    scope: ["OPC Podcast", "Podcast Reel", "Hook Optimization"],
    folderLabel: "Gold Killing Dollar_v03.mp4",
    href: "https://drive.google.com/file/d/1ZdPxAZfhjOeRiKvU2f1_YzWwUXji4mxt/view?usp=drivesdk",
    poster: "/work/opc-gold-dollar.webp",
    previewVideo: "/work/opc-gold-dollar.mp4",
    orientation: "portrait",
    sourceName: "Gold Killing Dollar_v03.mp4",
  },
  {
    id: "opc-he-rejected-columbia",
    index: "21",
    title: "He Rejected Columbia",
    category: "Podcast",
    subtitle: "OPC Podcast Reel · Story Clip",
    description:
      "Editorial story-led podcast clip featuring crisp host framing, bold red headline packaging, and smooth audio-visual flow.",
    scope: ["OPC Podcast", "Story Clip", "Caption Systems"],
    folderLabel: "He Rejected Columbia_v02.mp4",
    href: "https://drive.google.com/file/d/10EqfpxL0BnFvSpj7VBoTofpe3C_NuADo/view?usp=drivesdk",
    poster: "/work/opc-columbia.webp",
    previewVideo: "/work/opc-columbia.mp4",
    orientation: "portrait",
    sourceName: "He Rejected Columbia_v02.mp4",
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
    name: "OPC Podcast Reels",
    href: "https://drive.google.com/drive/folders/1mTqNwDSlYTBjcvMQGEp_RxfvACQstnpt?usp=drive_link",
  },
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
