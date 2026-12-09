const layout = document.querySelector("[data-reading-layout]");

if (layout) {
  const body = layout.querySelector("[data-reading-body]");
  const headings = Array.from(body.querySelectorAll("h2, h3")).filter(
    heading => heading.textContent.trim() && !heading.closest("aside, details, [hidden], [data-newsletter]")
  );
  if (headings.length > 1) initReadingLayout(layout, headings);
}

function setSectionIds(headings) {
  const used = new Set(Array.from(document.querySelectorAll("[id]"), node => node.id));
  for (const heading of headings) {
    if (!heading.id) {
      const slug = heading.textContent.trim().normalize("NFKC").toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
      let id = slug;
      for (let suffix = 2; used.has(id); suffix++) id = slug + "-" + suffix;
      heading.id = id;
      used.add(id);
    }
    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
  }
}

function initReadingLayout(layout, headings) {
  const rail = layout.querySelector(".readingRail");
  const contents = rail.querySelector("details");
  const list = rail.querySelector("[data-reading-links]");
  const current = rail.querySelector("[data-reading-current]");
  const desktop = window.matchMedia("(min-width: 992px)");
  const initialTarget = location.hash ? document.getElementById(readHash()) : null;
  const customLabels = JSON.parse(layout.dataset.readingLabels || "{}");
  setSectionIds(headings);
  const mainHeadings = headings.filter(heading => heading.tagName === "H2");
  const tracked = mainHeadings.length > 1 ? mainHeadings : headings;
  const labels = new Map(tracked.map(heading => {
    const full = heading.textContent.trim().replace(/\s+/g, " ");
    const named = Object.hasOwn(customLabels, heading.id) ? customLabels[heading.id] : null;
    const short = typeof named === "string" && named.trim() ? named.trim() : full;
    return [heading, {short, full}];
  }));
  const links = tracked.map(heading => {
    const {short, full} = labels.get(heading);
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + encodeURIComponent(heading.id);
    link.title = full;
    const label = document.createElement("span");
    label.className = "readingRailLabel";
    label.textContent = short;
    link.append(label);
    item.append(link);
    list.append(item);
    return link;
  });

  function syncRail() {
    contents.open = desktop.matches;
  }
  syncRail();
  desktop.addEventListener("change", syncRail);
  layout.classList.add("hasReadingRail");
  rail.hidden = false;
  const panels = preparePanels(tracked, labels);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let active = -1;
  let scheduled;
  function updateProgress() {
    scheduled = undefined;
    const line = desktop.matches ? Math.min(180, window.innerHeight * 0.26)
      : Math.max(115, rail.querySelector("summary").getBoundingClientRect().bottom + 16);
    let index = 0;
    for (let i = 1; i < tracked.length && tracked[i].getBoundingClientRect().top <= line; i++) index = i;
    const scroller = document.scrollingElement;
    if (scroller.scrollTop > 0 && scroller.scrollTop + window.innerHeight >= scroller.scrollHeight - 2 &&
        tracked.at(-1).getBoundingClientRect().top < innerHeight) index = tracked.length - 1;

    if (!reduceMotion.matches) updateSectionMotion(panels, window.innerHeight);
    if (index === active) return;
    if (active !== -1) links[active].removeAttribute("aria-current");
    const link = links[index];
    link.setAttribute("aria-current", "location");
    current.textContent = link.textContent;
    active = index;

    if (contents.open) keepLinkVisible(list, link);
  }

  function scheduleProgress() {
    if (scheduled === undefined) scheduled = requestAnimationFrame(updateProgress);
  }

  window.addEventListener("scroll", scheduleProgress, {passive: true});
  window.addEventListener("resize", scheduleProgress);
  reduceMotion.addEventListener("change", scheduleProgress);
  window.addEventListener("load", scheduleProgress, {once: true});
  contents.addEventListener("toggle", () => {
    if (contents.open && active !== -1) keepLinkVisible(list, links[active]);
    scheduleProgress();
  });
  list.addEventListener("click", event => {
    if (!desktop.matches && event.target.closest("a") &&
        !(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) contents.open = false;
  });
  if (location.hash && !initialTarget) {
    const target = headings.find(heading => heading.id === readHash());
    if (target) target.scrollIntoView({behavior: "instant"});
  }
  updateProgress();
}

function readHash() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return location.hash.slice(1);
  }
}

function keepLinkVisible(list, link) {
  const view = list.getBoundingClientRect();
  const row = link.getBoundingClientRect();
  if (row.top < view.top) list.scrollTop -= view.top - row.top;
  if (row.bottom > view.bottom) list.scrollTop += row.bottom - view.bottom;
}

function preparePanels(headings, labels) {
  const eligible = headings.filter(heading => heading.parentElement.matches(".readingBody, .articleBody"));
  const major = eligible.filter(heading => heading.tagName === "H2");
  const sections = major.length > 1 ? major : eligible;
  const boundaries = new Set(sections);

  return sections.map((heading, index) => {
    const panel = document.createElement("section");
    panel.className = "readingPanel";
    panel.classList.toggle("readingPanelTint", index % 2 === 0);
    panel.classList.toggle("readingPanelFirst", index === 0);
    panel.classList.toggle("readingPanelLast", index === sections.length - 1);
    panel.setAttribute("aria-labelledby", heading.id);
    heading.before(panel);

    const {short, full} = labels.get(heading);
    if (short !== full) {
      const kicker = document.createElement("div");
      kicker.className = "readingSectionLabel";
      kicker.setAttribute("aria-hidden", "true");
      kicker.textContent = short;
      panel.append(kicker);
    }
    let item = heading.nextSibling;
    panel.append(heading);
    while (item && !boundaries.has(item) &&
           !(item.nodeType === Node.ELEMENT_NODE && item.matches("aside, nav, footer"))) {
      const next = item.nextSibling;
      panel.append(item);
      item = next;
    }
    heading.classList.add("readingSectionStart");
    return panel;
  });
}

function updateSectionMotion(panels, viewportHeight) {
  const start = viewportHeight * 0.81;
  const travel = Math.max(viewportHeight * 0.46, 1);
  // Read positions before writing styles to keep scrolling updates predictable.
  const progress = panels.map(panel => {
    const portion = Math.max(0, Math.min(1, (start - panel.getBoundingClientRect().top) / travel));
    return portion * portion * (3 - 2 * portion);
  });
  panels.forEach((panel, index) => {
    const amount = progress[index];
    const scale = amount.toFixed(3);
    const shift = Math.round(14 * (1 - amount)) + "px";

    if (panel.style.getPropertyValue("--reading-progress") !== scale) {
      panel.style.setProperty("--reading-progress", scale);
    }
    if (panel.style.getPropertyValue("--reading-shift") !== shift) {
      panel.style.setProperty("--reading-shift", shift);
    }
  });
}
