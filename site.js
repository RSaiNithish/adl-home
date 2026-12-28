// The SERA app's address, used by every "Sign in" link. Change it only here.
const SERA_APP_URL = "https://sera.alldatalabs.in";

(function () {
  const header = document.querySelector(".site-header");
  const themeButton = document.querySelector(".theme-toggle");
  const toggle = document.querySelector(".nav-toggle");
  const panel = document.getElementById("menu");
  const progress = document.getElementById("progress");
  const memo = document.getElementById("memo");
  const form = document.getElementById("request-form");
  const railLinks = Array.from(document.querySelectorAll(".rail a"));
  const sections = railLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  function setMenu(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
  }

  function applyTheme(theme, persist) {
    const light = theme === "light";
    document.documentElement.setAttribute("data-theme", light ? "light" : "dark");
    themeButton.textContent = light ? "Dark" : "Light";
    themeButton.setAttribute("aria-pressed", light ? "true" : "false");
    themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.setAttribute("content", light ? "#f4f0e6" : "#090908");
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) icon.setAttribute("href", light ? "logo-light.png" : "logo-dark.png");
    if (persist) {
      try { localStorage.setItem("adl-theme", light ? "light" : "dark"); } catch (e) {}
    }
  }

  applyTheme(document.documentElement.getAttribute("data-theme") || "dark", false);
  themeButton.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "light" ? "dark" : "light", true);
  });

  toggle.addEventListener("click", function () {
    setMenu(panel.hidden);
  });

  panel.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) setMenu(false);
  });

  function onScroll() {
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    const ratio = max > 0 ? root.scrollTop / max : 0;
    progress.style.transform = "scaleX(" + ratio + ")";

    const mark = window.scrollY + header.offsetHeight + 32;
    let current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top + window.scrollY <= mark) current = section;
    });
    railLinks.forEach(function (link) {
      link.classList.toggle("is-on", current && link.getAttribute("href") === "#" + current.id);
    });
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (memo && "IntersectionObserver" in window) {
    const memoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        memoObserver.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    memoObserver.observe(memo);
  } else if (memo) {
    memo.classList.add("in");
  }

  if (SERA_APP_URL) {
    document.querySelectorAll("[data-sera-app]").forEach(function (link) {
      link.href = SERA_APP_URL;
      link.hidden = false;
    });
  }

  if (!form) return;
  const formButton = form.querySelector("button");
  const buttonLabel = formButton.textContent;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const message = document.getElementById("form-message");
    const button = formButton;
    button.disabled = true;
    button.textContent = "Sending";
    message.className = "form-note";
    message.textContent = "";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      if (response.ok) {
        message.textContent = "Received. We’ll reply by email.";
        message.classList.add("ok");
        form.reset();
      } else {
        message.textContent = "Something went wrong. Try again.";
        message.classList.add("bad");
      }
    } catch (error) {
      message.textContent = "Network error. Try again.";
      message.classList.add("bad");
    }

    button.disabled = false;
    button.textContent = buttonLabel;
  });
})();


// SERA demo: saved answers only. Nothing here calls the product.
(function () {
  const app = document.getElementById("demo-app");
  if (!app) return;
  const answers = [
    {
      input: "Ray-Ban", type: "Brand", confidence: "0.95",
      chain: [
        ["Luxottica Group S.p.A.", "Private", "549300I1NMOBS4B1LT88"],
        ["EssilorLuxottica Société anonyme", "Public", "549300M3VH1A3ER1TB49"]
      ],
      symbol: "EL.PA", isin: "FR0000121667", exchange: "Euronext Paris",
      source: "https://www.essilorluxottica.com/en/group/history/"
    },
    {
      input: "STARBUCKS", type: "Brand", confidence: "0.95",
      chain: [["Starbucks Corporation", "Public", "OQSJ1DU9TAOC51A47K68"]],
      symbol: "SBUX", isin: "US8552441094", exchange: "Nasdaq"
    },
    {
      input: "KROGER", type: "Company", confidence: "0.93",
      chain: [["The Kroger Co.", "Public", "6CPEOKI6OYJ13Q6O7870"]],
      symbol: "KR", isin: "US5010441013", exchange: "New York Stock Exchange"
    }
  ];
  const pick = app.querySelector(".demo-pick");
  const out = document.getElementById("demo-out");

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function row(name, value) {
    const node = el("div", "row");
    const label = el("div");
    label.append(el("div", "name", name));
    const val = el("div", "val");
    val.append(value);
    node.append(label, val);
    return node;
  }
  function show(answer) {
    pick.querySelectorAll("button").forEach(function (button, i) {
      button.setAttribute("aria-pressed", answers[i] === answer ? "true" : "false");
    });
    const mast = el("header", "memo-mast");
    mast.append(el("span", "", "SERA"), el("span", "", "Saved answer"));
    const chain = el("ol");
    [[answer.input, answer.type]].concat(answer.chain).forEach(function (step, i) {
      const item = el("li");
      item.style.setProperty("--i", i);
      item.append(el("strong", "", step[0]), el("span", "", step[2] ? step[1] + " · LEI " + step[2] : step[1]));
      chain.append(item);
    });
    const result = el("div", "demo-answer");
    result.style.setProperty("--i", answer.chain.length + 1);
    const verdict = el("div", "memo-verdict");
    verdict.append(el("p", "", "Listed company"), el("strong", "", answer.symbol),
      el("p", "rule-id", answer.chain[answer.chain.length - 1][0]));
    result.append(verdict, row("Status", "ok"), row("ISIN", answer.isin), row("Exchange", answer.exchange),
      row("Confidence", answer.confidence));
    if (answer.source) {
      const link = el("a", "", "essilorluxottica.com");
      link.href = answer.source;
      result.append(row("Source", link));
    }
    out.replaceChildren(mast, el("div", "memo-rules"), chain, result);
  }
  answers.forEach(function (answer) {
    const button = el("button", "", answer.input);
    button.type = "button";
    button.append(el("span", "", answer.type));
    button.addEventListener("click", function () { show(answer); });
    pick.append(button);
  });
  show(answers[0]);
})();
