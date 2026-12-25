import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const INPUT = path.join(ROOT, "assets", "hero-source.mp4");
const OUT_DIR = path.join(ROOT, "public", "frames");
const META_FILE = path.join(OUT_DIR, "manifest.json");

if (!fs.existsSync(INPUT)) {
  console.error(`Source video not found: ${INPUT}`);
  process.exit(1);
}

if (!ffmpegPath) {
  console.error("ffmpeg-static binary could not be resolved.");
  process.exit(1);
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

// Preserve full 16:9 composition and softly remove the corner mark with delogo
// before downscaling to crisp 1440x810 WebP frames.
const vf = "fps=24,delogo=x=1690:y=852:w=102:h=100,scale=1440:-2";

const args = [
  "-y",
  "-i", INPUT,
  "-vf", vf,
  "-c:v", "libwebp",
  "-quality", "82",
  "-compression_level", "5",
  "-preset", "photo",
  "-an",
  path.join(OUT_DIR, "frame_%03d.webp"),
];

console.log("Running ffmpeg to extract clean WebP frames...");
const result = spawnSync(ffmpegPath, args, { stdio: "inherit" });
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const files = fs
  .readdirSync(OUT_DIR)
  .filter((f) => f.startsWith("frame_") && f.endsWith(".webp"))
  .sort();

const totalBytes = files.reduce(
  (acc, f) => acc + fs.statSync(path.join(OUT_DIR, f)).size,
  0
);

const manifest = {
  frameCount: files.length,
  fps: 24,
  ext: "webp",
  pattern: "/frames/frame_{index}.webp",
  totalBytes,
};

fs.writeFileSync(META_FILE, JSON.stringify(manifest, null, 2));

console.log(
  `Extracted ${files.length} WebP frames (${(totalBytes / 1024 / 1024).toFixed(2)} MB total) -> ${OUT_DIR}`
);
