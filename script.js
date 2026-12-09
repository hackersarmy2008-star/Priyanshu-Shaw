const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const loader = $("#loader");
let count = 0;
const counter = $("#load-count");
const countTimer = setInterval(() => {
  count = Math.min(99, count + Math.ceil(Math.random() * 13));
  counter.textContent = String(count).padStart(2, "0");
}, 110);
window.addEventListener("load", () => {
  clearInterval(countTimer); counter.textContent = "100";
  setTimeout(() => loader.classList.add("done"), 450);
});

// Mobile navigation
$("#menu-toggle").addEventListener("click", () => $("#nav-links").classList.toggle("open"));
$$(".nav-links a").forEach(a => a.addEventListener("click", () => $("#nav-links").classList.remove("open")));
$("#year").textContent = new Date().getFullYear();

// Reveal-on-scroll
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach(el => revealObserver.observe(el));

// Custom cursor on pointer devices
if (matchMedia("(pointer:fine)").matches) {
  const dot = $("#cursor-dot"), ring = $("#cursor-ring");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  document.addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; dot.style.opacity = ring.style.opacity = 1; });
  function cursorLoop() {
    dot.style.left = x + "px"; dot.style.top = y + "px";
    rx += (x - rx) * .16; ry += (y - ry) * .16;
    ring.style.left = rx + "px"; ring.style.top = ry + "px";
    requestAnimationFrame(cursorLoop);
  } cursorLoop();
  $$("a,button").forEach(el => {
    el.addEventListener("mouseenter", () => ring.classList.add("hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
  });
}

// Holographic particle orb — no external 3D library required.
const canvas = $("#orb-canvas"), ctx = canvas.getContext("2d");
let width = 0, height = 0, particles = [];
function resizeOrb() {
  const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  width = rect.width; height = rect.height;
  canvas.width = width * dpr; canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({length: 330}, (_, i) => {
    const theta = Math.random() * Math.PI * 2, phi = Math.acos(2 * Math.random() - 1);
    return {theta, phi, r: 95 + Math.random() * 38, size: .45 + Math.random() * 1.3, phase: Math.random() * 6.28, speed: .001 + Math.random() * .002, i};
  });
}
function drawOrb(t) {
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2, cy = height / 2, rot = t * .00018;
  const points = particles.map(p => {
    const a = p.theta + rot + Math.sin(t * .0005 + p.phase) * .08;
    const b = p.phi + Math.cos(t * .00035 + p.phase) * .04;
    const x = p.r * Math.sin(b) * Math.cos(a), y = p.r * Math.cos(b), z = p.r * Math.sin(b) * Math.sin(a);
    const perspective = 260 / (260 + z);
    return {x:cx + x * perspective, y:cy + y * perspective, z, size:p.size * perspective, alpha:.28 + (z + 135) / 270 * .65};
  });
  points.sort((a,b)=>a.z-b.z);
  points.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    ctx.fillStyle = `rgba(82,232,255,${Math.max(.12,Math.min(.9,p.alpha))})`; ctx.fill();
  });
  // Fine latitude/longitude arcs
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot * .35);
  ctx.strokeStyle = "rgba(61,218,255,.17)"; ctx.lineWidth = .65;
  for(let i=-2;i<=2;i++){
    ctx.beginPath(); ctx.ellipse(0,0,116,Math.sqrt(Math.max(0,1-(i*.22)**2))*116,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
  requestAnimationFrame(drawOrb);
}
resizeOrb(); requestAnimationFrame(drawOrb);
window.addEventListener("resize", resizeOrb);

// Public GitHub repositories, loaded directly from GitHub's public API.
const USER = "hackersarmy2008-star";
async function loadRepositories() {
  const status = $("#github-status"), list = $("#repo-list"), count = $("#repo-count");
  try {
    const response = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated&type=public`);
    if (!response.ok) throw new Error("GitHub API response was not available");
    const repos = await response.json();
    const publicRepos = repos.filter(r => !r.fork);
    count.textContent = publicRepos.length;
    status.textContent = "Public repositories synced from GitHub · Updated automatically";
    const featured = [
      ["EDITH AI", ["edith", "edith-ai"]],
      ["EduTwin AI", ["edutwin", "edu-twin"]],
      ["AI Viral Clipper", ["viral-clipper", "ai-viral"]],
      ["NEXUS WhatsApp AI", ["nexus-whatsapp", "whatsapp-ai"]],
      ["NEXUS AI Assistant", ["nexus-ai", "nexus-assistant"]]
    ];
    const cards = $$("#featured-projects .project-card");
    featured.forEach(([title, keys], i) => {
      const match = publicRepos.find(r => keys.some(k => r.name.toLowerCase().includes(k)));
      if (match && cards[i]) cards[i].querySelector(".project-link").href = match.html_url;
    });
    list.innerHTML = publicRepos.slice(0, 6).map(repo => `
      <article class="repo-item">
        <a href="${repo.html_url}" target="_blank" rel="noreferrer">${escapeHTML(repo.name)} ↗</a>
        <p>${escapeHTML(repo.description || repo.language || "Public GitHub repository")}</p>
      </article>`).join("");
  } catch (error) {
    count.textContent = "—";
    status.textContent = "Live repository list could not load right now. Visit GitHub to browse all projects.";
    list.innerHTML = "";
  }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
loadRepositories();
