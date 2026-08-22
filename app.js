const STORE = "lvb-wall-v0";
const TILTS = ["-1.1deg", "0.8deg", "-0.4deg", "1.3deg", "-1.6deg", "0.5deg", "1deg"];

const $app = document.getElementById("app");

function loadExtra() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{"people":[],"pins":[]}');
  } catch {
    return { people: [], pins: [] };
  }
}

function saveExtra(extra) {
  localStorage.setItem(STORE, JSON.stringify(extra));
}

function state() {
  const extra = loadExtra();
  const people = [...SEED.people];
  for (const p of extra.people) {
    if (!people.some((x) => x.slug === p.slug)) people.push(p);
  }
  return { people, pins: [...SEED.pins, ...extra.pins] };
}

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "someone";
}

function personBySlug(slug) {
  return state().people.find((p) => p.slug === slug);
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseHash() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "people" && parts[1]) return { view: "person", slug: parts[1] };
  if (parts[0] === "people") return { view: "people" };
  if (parts[0] === "pin" && parts[1] === "new") return { view: "submit" };
  if (parts[0] === "pin" && !parts[1]) return { view: "submit" };
  if (parts[0] === "work" && parts[1]) return { view: "work", id: parts[1] };
  if (parts[0] === "week" && parts[1]) return { view: "wall", week: Number(parts[1]) };
  return { view: "wall", week: "all" };
}

function setNav(view) {
  document.querySelectorAll(".nav a[data-nav]").forEach((a) => {
    a.classList.toggle("is-on", a.dataset.nav === view || (view === "wall" && a.dataset.nav === "wall"));
  });
}

function weekLabel(n) {
  if (Number(n) === 0) return "Week 0 · before class";
  return `Week ${n}`;
}

function card(pin, i) {
  const person = personBySlug(pin.person);
  const img = pin.image
    ? `<img src="${escapeHtml(pin.image)}" alt="" />`
    : `<img alt="" style="background:#d7c7b0" />`;
  const excerpt = escapeHtml((pin.made || "").slice(0, 140)) + ((pin.made || "").length > 140 ? "…" : "");
  const wide = pin.image && pin.image.includes("house");
  return `<a class="card${wide ? " wide" : ""}" href="#/work/${encodeURIComponent(pin.id)}" style="--tilt:${TILTS[i % TILTS.length]}">
    ${img}
    <figcaption>
      <div class="who">${escapeHtml(weekLabel(pin.week))} · ${escapeHtml(person ? person.name : pin.person)}</div>
      <h3>${escapeHtml(pin.title)}</h3>
      <p>${excerpt}</p>
    </figcaption>
  </a>`;
}

function wall(week) {
  const { pins } = state();
  const weeks = [...new Set(pins.map((p) => p.week))].sort((a, b) => a - b);
  const filtered = week === "all" ? pins : pins.filter((p) => Number(p.week) === Number(week));
  const chips = [`<button data-week="all" class="${week === "all" ? "is-on" : ""}">All</button>`]
    .concat(
      weeks.map(
        (w) =>
          `<button data-week="${w}" class="${String(week) === String(w) ? "is-on" : ""}">${escapeHtml(weekLabel(w))}</button>`
      )
    )
    .join("");
  return `
    <section class="lede">
      <div>
        <h1>What the room is making.</h1>
        <p>${escapeHtml(SEED.course.note)} Pin something of yours — a screenshot is enough. The paragraphs are the class.</p>
      </div>
      <div class="meta">${escapeHtml(SEED.course.room)}<br/>${filtered.length} pinned</div>
    </section>
    <div class="weeks">${chips}</div>
    <div class="wall">${filtered.map(card).join("") || `<p class="empty">Nothing on the wall for this week yet.</p>`}</div>`;
}

function people() {
  const { people, pins } = state();
  return `
    <section class="lede">
      <div>
        <h1>Journeys.</h1>
        <p>Same person, week after week. A project can stay and change.</p>
      </div>
    </section>
    <div class="people">
      ${people
        .map((p) => {
          const n = pins.filter((x) => x.person === p.slug).length;
          return `<a class="person" href="#/people/${encodeURIComponent(p.slug)}">
            <div class="kicker">${n} pin${n === 1 ? "" : "s"}</div>
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.edge || "")}</p>
          </a>`;
        })
        .join("")}
    </div>`;
}

function personView(slug) {
  const person = personBySlug(slug);
  if (!person) return `<p class="empty">No one here by that name.</p>`;
  const pins = state()
    .pins.filter((p) => p.person === slug)
    .sort((a, b) => a.week - b.week);
  return `
    <section class="journey-head lede">
      <div>
        <div class="kicker">Student</div>
        <h1>${escapeHtml(person.name)}</h1>
        <p>${escapeHtml(person.edge || "")}</p>
      </div>
    </section>
    <div class="wall">${pins.map(card).join("") || `<p class="empty">Nothing pinned yet.</p>`}</div>`;
}

function workView(id) {
  const pin = state().pins.find((p) => p.id === id);
  if (!pin) return `<p class="empty">That pin is gone.</p>`;
  const person = personBySlug(pin.person);
  const img = pin.image ? `<img src="${escapeHtml(pin.image)}" alt="${escapeHtml(pin.title)}" />` : "";
  const link = pin.url
    ? `<p><a href="${escapeHtml(pin.url)}" target="_blank" rel="noreferrer">Live artifact ↗</a></p>`
    : "";
  return `
    <p class="kicker"><a href="#/people/${encodeURIComponent(pin.person)}">${escapeHtml(person ? person.name : pin.person)}</a>
      · ${escapeHtml(weekLabel(pin.week))} · ${escapeHtml(pin.project)}</p>
    <h1 style="font-family:var(--serif);font-weight:460;letter-spacing:-.04em;font-size:clamp(2rem,4vw,3rem);margin:.3rem 0 1rem">${escapeHtml(pin.title)}</h1>
    <figure class="pin-hero">${img}</figure>
    ${link}
    <div class="prose">
      <div><h2>What I made</h2><p>${escapeHtml(pin.made)}</p></div>
      <div><h2>How it went</h2><p>${escapeHtml(pin.process)}</p></div>
      <div><h2>Want to learn</h2><p>${escapeHtml(pin.learn)}</p></div>
    </div>`;
}

function submitView() {
  const { people } = state();
  return `
    <form class="form" id="pin-form">
      <h1>Pin something.</h1>
      <p class="hint">Screenshot or a few words. This stays in your browser on top of the seed — it is a vibe, not a database.</p>
      <div class="row">
        <label>Your name
          <input name="name" list="people-list" required placeholder="Mira Solano" />
        </label>
        <label>Week
          <select name="week">
            <option value="0">0 · before class</option>
            <option value="1" selected>1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </label>
      </div>
      <datalist id="people-list">${people.map((p) => `<option value="${escapeHtml(p.name)}"></option>`).join("")}</datalist>
      <div class="row">
        <label>Project name
          <input name="project" required placeholder="skip-oracle" />
        </label>
        <label>Title for this pin
          <input name="title" required placeholder="Skip Oracle, at the stop" />
        </label>
      </div>
      <label>Optional live URL
        <input name="url" type="url" placeholder="https://" />
      </label>
      <label>Screenshot
        <input name="image" type="file" accept="image/*" />
      </label>
      <label>What I made
        <textarea name="made" required></textarea>
      </label>
      <label>How it went
        <textarea name="process" required></textarea>
      </label>
      <label>What I want to learn next
        <textarea name="learn" required></textarea>
      </label>
      <button type="submit">Pin to the wall</button>
    </form>`;
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1400;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function onSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const name = String(fd.get("name") || "").trim();
  const extra = loadExtra();
  let person = state().people.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (!person) {
    person = { slug: slugify(name), name, edge: "just arrived" };
    extra.people.push(person);
  }
  const imageFile = e.target.image.files[0];
  const image = await readFile(imageFile);
  extra.pins.push({
    id: `${person.slug}-${Date.now()}`,
    person: person.slug,
    project: slugify(String(fd.get("project") || "work")),
    title: String(fd.get("title") || "Untitled"),
    week: Number(fd.get("week") || 1),
    image,
    url: String(fd.get("url") || ""),
    made: String(fd.get("made") || ""),
    process: String(fd.get("process") || ""),
    learn: String(fd.get("learn") || ""),
  });
  saveExtra(extra);
  location.hash = "#/";
}

function bindWall() {
  $app.querySelectorAll(".weeks button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const w = btn.dataset.week;
      location.hash = w === "all" ? "#/" : `#/week/${w}`;
    });
  });
}

function render() {
  const r = parseHash();
  const view =
    r.view === "submit" ? "submit" : r.view === "people" || r.view === "person" ? "people" : r.view === "work" ? "" : "wall";
  setNav(view);
  if (r.view === "people") $app.innerHTML = people();
  else if (r.view === "person") $app.innerHTML = personView(r.slug);
  else if (r.view === "work") $app.innerHTML = workView(r.id);
  else if (r.view === "submit") {
    $app.innerHTML = submitView();
    $app.querySelector("#pin-form").addEventListener("submit", onSubmit);
  } else {
    $app.innerHTML = wall(r.week);
    bindWall();
  }
}

document.getElementById("reset").addEventListener("click", () => {
  localStorage.removeItem(STORE);
  location.hash = "#/";
  render();
});

window.addEventListener("hashchange", render);
render();
