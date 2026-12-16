
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, "config.json"), "utf8")
);

const statsPath = path.join(__dirname, "data", "stats.json");

const stats = fs.existsSync(statsPath)
  ? JSON.parse(fs.readFileSync(statsPath, "utf8"))
  : {
      repositories: 0,
      followers: 0,
      commits: 0,
      pullRequests: 0,
      issues: 0
    };

const outputDir = path.join(rootDir, "assets");
fs.mkdirSync(outputDir, { recursive: true });

const accent = config.theme?.accent || "#ff3b3b";
const background = config.theme?.background || "#0d1117";
const text = config.theme?.text || "#f0f6fc";

function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function card(title, content, width = 900, height = 220) {
  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       xmlns:xlink="http://www.w3.org/1999/xlink"
       width="${width}" height="${height}"
       viewBox="0 0 ${width} ${height}">

    <defs>
      <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#161b22"/>
        <stop offset="100%" stop-color="${background}"/>
      </linearGradient>

      <style>
        text {
          font-family: 'Courier New', monospace;
        }
        .heading {
          font-size: 22px;
          font-weight: bold;
          letter-spacing: 2px;
        }
        .value {
          font-size: 30px;
          font-weight: bold;
        }
        .label {
          fill: #8b949e;
          font-size: 13px;
        }
      </style>
    </defs>

    <rect width="100%" height="100%" rx="18"
          fill="url(#panel)"
          stroke="#30363d"
          stroke-width="1.5"/>

    <text x="35" y="45"
          class="heading"
          fill="${accent}">${escapeXml(title)}</text>

    <line x1="35" y1="62" x2="${width - 35}" y2="62"
          stroke="#30363d"/>

    ${content}
  </svg>`;
}

// HEADER + AVATAR

const avatarPath = path.join(outputDir, "avatar.png");

let avatar = "";

if (fs.existsSync(avatarPath)) {
  const avatarBase64 = fs.readFileSync(avatarPath).toString("base64");

  avatar = `
    <defs>
      <clipPath id="avatarClip">
        <circle cx="105" cy="145" r="57"/>
      </clipPath>
    </defs>

    <circle cx="105" cy="145" r="62"
            fill="none" stroke="${accent}" stroke-width="3"/>

    <image x="48" y="88" width="114" height="114"
           href="data:image/png;base64,${avatarBase64}"
           clip-path="url(#avatarClip)"
           preserveAspectRatio="xMidYMid slice"/>
  `;
} else {
  avatar = `
    <circle cx="105" cy="145" r="57"
            fill="#161b22" stroke="${accent}" stroke-width="3"/>
    <text x="105" y="155" text-anchor="middle"
          font-size="30" fill="${accent}">SB</text>
  `;
}

const header = `
  ${avatar}

  <text x="190" y="125"
        fill="${text}" font-size="34"
        font-weight="bold">SAYAN BISWAS</text>

  <text x="190" y="157"
        fill="#8b949e" font-size="17">
    ${escapeXml(config.role)} | ${escapeXml(config.college)}
  </text>

  <text x="190" y="187"
        fill="${accent}" font-size="16">
    ${escapeXml(config.location)}
  </text>

  <circle cx="820" cy="105" r="6" fill="${accent}">
    <animate attributeName="opacity"
             values="1;0.2;1"
             dur="2s" repeatCount="indefinite"/>
  </circle>

  <text x="790" y="135"
        fill="#8b949e" font-size="11">ONLINE</text>
`;

fs.writeFileSync(
  path.join(outputDir, "header.svg"),
  card("HELLO, WORLD!", header, 900, 230)
);

// ABOUT ME

const about = `
  <text x="35" y="95" fill="#8b949e" font-size="17">
    $ git log --oneline
  </text>

  <circle cx="48" cy="125" r="5" fill="${accent}"/>

  <text x="70" y="131" fill="${text}" font-size="18">
    Learning Computer Science
  </text>

  <circle cx="48" cy="160" r="5" fill="${accent}"/>

  <text x="70" y="166" fill="${text}" font-size="18">
    Exploring Python, AI &amp; Machine Learning
  </text>
`;

fs.writeFileSync(
  path.join(outputDir, "about.svg"),
  card("ABOUT ME", about, 900, 210)
);

// GITHUB STATISTICS

const statItems = [
  ["Repositories", stats.repositories],
  ["Followers", stats.followers],
  ["Commits", stats.commits],
  ["Pull Requests", stats.pullRequests],
  ["Issues", stats.issues]
];

const statContent = statItems.map((item, index) => {
  const x = 35 + index * 170;

  return `
    <text x="${x}" y="115" class="value" fill="${text}">
      ${Number(item[1]) || 0}
    </text>

    <text x="${x}" y="150" class="label">
      ${escapeXml(item[0])}
    </text>
  `;
}).join("");

fs.writeFileSync(
  path.join(outputDir, "stats.svg"),
  card("GITHUB STATISTICS", statContent, 900, 190)
);

// TECH INTERESTS

const interests = (config.interests || []).map((interest, index) => {
  const x = 35 + (index % 2) * 420;
  const y = 100 + Math.floor(index / 2) * 65;

  return `
    <rect x="${x}" y="${y - 27}"
          width="370" height="42" rx="9"
          fill="#161b22" stroke="#30363d"/>

    <text x="${x + 18}" y="${y}"
          fill="${text}" font-size="17">
      ${escapeXml(interest)}
    </text>
  `;
}).join("");

fs.writeFileSync(
  path.join(outputDir, "stack.svg"),
  card("TECH INTERESTS", interests, 900, 250)
);

// PROJECT SHOWCASE

const projects = config.projects || [];

const projectContent = projects.slice(0, 4).map((project, index) => {
  const x = 35 + (index % 2) * 420;
  const y = 95 + Math.floor(index / 2) * 125;

  return `
    <rect x="${x}" y="${y - 20}"
          width="390" height="100" rx="10"
          fill="#161b22" stroke="#30363d"/>

    <circle cx="${x + 22}" cy="${y + 5}" r="5"
            fill="${accent}"/>

    <text x="${x + 38}" y="${y + 10}"
          fill="${text}" font-size="17"
          font-weight="bold">
      ${escapeXml(project.name)}
    </text>

    <text x="${x + 18}" y="${y + 37}"
          fill="#8b949e" font-size="12">
      ${escapeXml(project.description)}
    </text>

    <text x="${x + 18}" y="${y + 60}"
          fill="${accent}" font-size="12">
      ${escapeXml(project.tech)}
    </text>

    <a href="${escapeXml(project.url)}"
       target="_blank">
      <rect x="${x + 305}" y="${y + 43}"
            width="65" height="25" rx="5"
            fill="${accent}" opacity="0.18"/>
      <text x="${x + 337}" y="${y + 60}"
            text-anchor="middle"
            fill="${accent}" font-size="11">VIEW</text>
    </a>
  `;
}).join("");

fs.writeFileSync(
  path.join(outputDir, "projects.svg"),
  card("FEATURED PROJECTS", projectContent, 900, 350)
);

// ANIMATED FOOTER

const footer = `
  <text x="35" y="105" fill="${text}" font-size="20">
    Thanks for visiting my profile!
  </text>

  <text x="35" y="145" fill="${accent}" font-size="17">
    Keep learning. Keep building. Keep growing.
  </text>

  <circle cx="650" cy="140" r="5" fill="${accent}">
    <animate attributeName="cx"
             values="650;850;650"
             dur="3s" repeatCount="indefinite"/>
  </circle>
`;

fs.writeFileSync(
  path.join(outputDir, "footer.svg"),
  card("END OF TRANSMISSION", footer, 900, 190)
);

console.log("Profile cards generated successfully!");
console.log(fs.readdirSync(outputDir));
