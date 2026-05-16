/* ================================================
   data.js — ALL STATIC DATA
   
   This file contains data that doesn't change:
   - The 8 phases of your roadmap
   - Motivational quotes
   - Mood options
   
   You can edit quotes or add new ones anytime.
================================================ */


/* ================================================
   ROADMAP PHASES
   
   Each phase has:
   - id     → phase number (1–8)
   - name   → display name
   - months → time frame from your plan
   - color  → accent color for that phase
   - topics → list of things to learn
================================================ */
const PHASES = [
  {
    id: 1,
    name: "Web Dev / Backend",
    months: "Month 1–2",
    color: "#00f5a0", /* neon green */
    topics: [
      "Node.js", "Express.js", "REST APIs",
      "CRUD Operations", "Auth / JWT",
      "MySQL / MongoDB", "Postman"
    ]
  },
  {
    id: 2,
    name: "Linux + Git + Networking",
    months: "Month 3–4",
    color: "#00d9f5", /* electric cyan */
    topics: [
      "Linux CLI", "File Permissions", "SSH",
      "Users & Groups", "Services & Logs",
      "Git & GitHub", "DNS", "HTTP/HTTPS",
      "Firewalls", "Load Balancer Basics"
    ]
  },
  {
    id: 3,
    name: "Cloud (AWS)",
    months: "Month 5–6",
    color: "#f5a000", /* warm orange */
    topics: [
      "IAM", "EC2", "S3", "VPC",
      "Route 53", "CloudWatch", "RDS",
      "Load Balancer", "Auto Scaling"
    ]
  },
  {
    id: 4,
    name: "Docker",
    months: "Month 7",
    color: "#7b61ff", /* electric purple */
    topics: [
      "Images", "Containers", "Dockerfile",
      "Docker Compose", "Volumes", "Networking"
    ]
  },
  {
    id: 5,
    name: "CI/CD Pipelines",
    months: "Month 8",
    color: "#f500a0", /* hot pink */
    topics: [
      "GitHub Actions", "Jenkins Basics",
      "Auto Build", "Auto Test", "Auto Deploy"
    ]
  },
  {
    id: 6,
    name: "Kubernetes",
    months: "Month 9",
    color: "#00f5a0", /* green again */
    topics: [
      "Pods", "Deployments", "Services",
      "ConfigMaps", "Secrets", "Scaling"
    ]
  },
  {
    id: 7,
    name: "Terraform + Monitoring",
    months: "Month 10",
    color: "#f5a000", /* orange again */
    topics: [
      "Terraform IaC", "Prometheus Basics",
      "Grafana Basics", "AWS Infra as Code"
    ]
  },
  {
    id: 8,
    name: "Resume + Jobs",
    months: "Month 11–12",
    color: "#f55000", /* red-orange */
    topics: [
      "Portfolio on GitHub", "LinkedIn Optimization",
      "Interview Prep", "Job Applications",
      "AWS Cloud Practitioner Cert",
      "AWS Solutions Architect Cert"
    ]
  }
];


/* ================================================
   MOTIVATIONAL QUOTES
   
   One is picked randomly each time the page loads.
   Add more if you want — just follow the same format.
================================================ */
const QUOTES = [
  "Your only competition is yesterday's version of you.",
  "Day 1 > Someday.",
  "Obsession. Not motivation. Obsession.",
  "Reduce goals. Increase completion.",
  "Messy. Quiet. Slow. Then suddenly — dangerous.",
  "That fear means it matters. Convert it into discipline.",
  "1 year of focus can create 10 years of difference.",
  "You built it. They'll call it luck.",
  "Start today. Even 1 hour. That's enough.",
  "You're not lost. You're planning. That already separates you.",
  "At first: confused. Then: things connect. Then: dangerous.",
  "Finish backend by June. Linux by August. AWS by October.",
  "Some days you'll feel dumb for 4 hours. Keep going.",
  "One day someone pays you for skills that feel impossible today.",
  "Your GitHub contribution graph tells your story. Write it daily.",
];


/* ================================================
   MOOD OPTIONS
   
   Each mood has:
   - label  → display text with emoji
   - score  → numeric value (1–5) for averaging
   - emoji  → just the emoji, used in heatmap dots
================================================ */
const MOODS = [
  { label: "🔥 Unstoppable", score: 5, emoji: "🔥" },
  { label: "💪 Solid",       score: 4, emoji: "💪" },
  { label: "😐 Okay",        score: 3, emoji: "😐" },
  { label: "😴 Tired",       score: 2, emoji: "😴" },
  { label: "🌧️ Struggling",  score: 1, emoji: "🌧️" },
];


/* ================================================
   HELPER FUNCTIONS FOR DATA
================================================ */

/* Get a random quote from the list */
function getRandomQuote() {
  const index = Math.floor(Math.random() * QUOTES.length);
  return QUOTES[index];
}

/* Get a phase object by its ID */
function getPhaseById(id) {
  return PHASES.find(p => p.id === id) || PHASES[0];
}

/* Get a mood object by its label string */
function getMoodByLabel(label) {
  return MOODS.find(m => m.label === label) || null;
}

/* 
  Get today's date as a string "YYYY-MM-DD"
  This format is used as the key for all log entries
*/
function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

/*
  Format a date string "YYYY-MM-DD" into readable text
  e.g. "2025-06-15" → "Jun 15, 2025"
*/
function formatDate(dateStr) {

  const d = new Date(dateStr);

  if (isNaN(d.getTime())) {
    return dateStr;
  }

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

/*
  Calculate days remaining until target date
*/
function getDaysRemaining() {
  const today = new Date();
  const target = new Date(CONFIG.TARGET_DATE);
  const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}