// Request form. Kept first and on its own, so an error elsewhere can't break it.
// The button is disabled in the HTML and only enabled here, once we handle the submit.
(function () {
  const form = document.getElementById("request-form");
  if (!form) return;
  const button = form.querySelector("button");
  const message = document.getElementById("form-message");
  const label = button.textContent;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (button.disabled) return;
    const waitlist = form.elements.interest.value === "Data Readiness Report";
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
        message.textContent = waitlist
          ? "You’re on the list. We’ll email you when it opens."
          : "Received. We’ll reply by email.";
        message.classList.add("ok");
        form.reset();
      } else {
        message.textContent = "Something went wrong. Try again, or email info@alldatalabs.in.";
        message.classList.add("bad");
      }
    } catch (error) {
      message.textContent = "Network error. Try again, or email info@alldatalabs.in.";
      message.classList.add("bad");
    }
    button.disabled = false;
    button.textContent = label;
  });
  button.disabled = false;
})();

// The SERA app's address, used by every "Sign in" link. Change it only here.
const SERA_APP_URL = "https://sera.alldatalabs.in";

(function () {
  const header = document.querySelector(".site-header");
  const themeButton = document.querySelector(".theme-toggle");
  const toggle = document.querySelector(".nav-toggle");
  const panel = document.getElementById("menu");
  const progress = document.getElementById("progress");
  const memo = document.getElementById("memo");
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
})();


// SERA demo: saved answers only. Nothing here calls the product.
(function () {
  const app = document.getElementById("demo-app");
  if (!app) return;
  // "sent" is what the visitor sees we sent; "type" is what SERA said it was.
  const answers = [
    {
      input: "Ray-Ban", sent: "Brand", type: "Brand", confidence: "High",
      chain: [
        ["Luxottica Group S.p.A.", "Private", "549300I1NMOBS4B1LT88"],
        ["EssilorLuxottica Société anonyme", "Public", "549300M3VH1A3ER1TB49"]
      ],
      symbol: "EL.PA", isin: "FR0000121667", exchange: "Euronext Paris",
      source: "https://www.essilorluxottica.com/en/group/history/"
    },
    {
      input: "Toys R Us", sent: "Brand", type: "Brand", confidence: "Medium",
      reason: "The review agreed, but the owner isn’t confirmed in the company registry.",
      note: "SERA found the owner, but the registry didn’t confirm it, so check it before you rely on it.",
      chain: [["Toys \"R\" Us, Inc.", "Private"], ["Tru Kids, Inc.", "Private"], ["WHP Global, LLC", "Private"]],
      source: "https://en.wikipedia.org/wiki/Toys_%22R%22_Us"
    },
    {
      input: "DELTA", sent: "Unclear name",
      candidates: [
        ["Delta Air Lines, Inc.", "DAL", "US2473617023", "NYSE"],
        ["Delta Electronics, Inc.", "2308.TW", "TW0002308004", "Taiwan Stock Exchange"],
        ["Delta Faucet Company → Masco Corporation", "MAS", "US5745991068", "NYSE"],
        ["Delta Galil Industries Ltd.", "DELG.TA", "", "Tel Aviv Stock Exchange"]
      ]
    },
    {
      input: "SNICKERS", sent: "Brand", type: "Brand", confidence: "High",
      chain: [["Mars, Incorporated", "Private", "54930073HKEO6GZBSS03"]],
      source: "https://en.wikipedia.org/wiki/Snickers"
    },
    { input: "Tzembolic Harwick Supplies", sent: "Invented name", notFound: true },
    {
      input: "CHIPOTLE 1234 AUSTIN TX", sent: "Card line", type: "Brand", confidence: "High",
      chain: [["Chipotle Mexican Grill, Inc.", "Public"]],
      symbol: "CMG", isin: "US1696561059", exchange: "NYSE",
      source: "https://finance.yahoo.com/quote/CMG/"
    },
    {
      input: "https://www.zappos.com/womens-shoes", sent: "Web address", type: "Domain", confidence: "High",
      chain: [
        ["Zappos.com LLC", "Private"],
        ["Amazon.com, Inc.", "Public", "ZXTILKJKG63JELOEG630"]
      ],
      symbol: "AMZN", isin: "US0231351067", exchange: "Nasdaq",
      source: "https://www.zappos.com/c/about"
    },
    {
      input: "Candy Crush Saga", sent: "Product", type: "Product", confidence: "High",
      chain: [
        ["King Digital Entertainment Limited", "Private"],
        ["Activision Blizzard, Inc.", "Private"],
        ["Microsoft Corporation", "Public"]
      ],
      symbol: "MSFT", isin: "US5949181045", exchange: "Nasdaq",
      source: "https://en.wikipedia.org/wiki/King_(company)"
    },
    {
      input: "AirPods", sent: "Product", type: "Product", confidence: "High",
      chain: [["Apple Inc.", "Public", "HWUPKR0MPOU8FGXBT394"]],
      symbol: "AAPL", isin: "US0378331005", exchange: "Nasdaq",
      source: "https://www.nasdaq.com/market-activity/stocks/aapl"
    },
    {
      input: "STARBUCKS", sent: "Brand", type: "Brand", confidence: "High",
      chain: [["Starbucks Corporation", "Public", "OQSJ1DU9TAOC51A47K68"]],
      symbol: "SBUX", isin: "US8552441094", exchange: "Nasdaq",
      source: "https://finance.yahoo.com/quote/SBUX/"
    },
    {
      input: "KROGER", sent: "Company", type: "Company", confidence: "High",
      chain: [["The Kroger Co.", "Public", "6CPEOKI6OYJ13Q6O7870"]],
      symbol: "KR", isin: "US5010441013", exchange: "NYSE",
      source: "https://finance.yahoo.com/quote/KR/"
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
    if (answer.candidates) {
      const list = el("div", "demo-answer");
      const head = el("div", "memo-verdict unclear");
      head.append(el("p", "", answer.input), el("strong", "", "Ambiguous"),
        el("p", "rule-id", answer.candidates.length + " candidates, most likely first"));
      list.append(head);
      answer.candidates.forEach(function (c) {
        const item = row(c[0], "");
        item.firstChild.append(el("div", "sub", c.slice(1, 4).filter(Boolean).join(" · ")));
        list.append(item);
      });
      list.append(el("p", "memo-foot", "SERA doesn’t pick one for you. An unclear name has no confidence level."));
      out.replaceChildren(mast, el("div", "memo-rules"), list);
      return;
    }
    if (answer.notFound) {
      const none = el("div", "demo-answer");
      const head = el("div", "memo-verdict unclear");
      head.append(el("p", "", answer.input), el("strong", "", "Not found"),
        el("p", "rule-id", "No company, no ticker"));
      none.append(head, row("Status", "not found"), row("Charge", "None"),
        el("p", "memo-foot", "We made this name up. SERA couldn’t verify anything, so it gave no answer."));
      out.replaceChildren(mast, el("div", "memo-rules"), none);
      return;
    }
    const chain = el("ol");
    [[answer.input, answer.type]].concat(answer.chain).forEach(function (step, i) {
      const item = el("li");
      item.style.setProperty("--i", i);
      item.append(el("strong", "", step[0]), el("span", "", step[2] ? step[1] + " · LEI " + step[2] : step[1]));
      chain.append(item);
    });
    const result = el("div", "demo-answer");
    result.style.setProperty("--i", answer.chain.length + 1);
    const verdict = el("div", answer.symbol ? "memo-verdict" : "memo-verdict unclear");
    verdict.append(el("p", "", "Listed company"), el("strong", "", answer.symbol || "Not listed"),
      el("p", "rule-id", answer.symbol ? answer.chain[answer.chain.length - 1][0] : "No listed company in the chain, so no ticker"));
    result.append(verdict, row("Status", "ok"));
    if (answer.symbol) result.append(row("ISIN", answer.isin), row("Exchange", answer.exchange));
    const confidence = row("Confidence", answer.confidence);
    if (answer.confidence === "Medium") confidence.lastChild.classList.add("warn");
    confidence.firstChild.append(el("div", "sub", answer.reason || (answer.symbol
      ? "Ticker and ISIN confirmed, and the review agreed."
      : "Owner found in the company registry, and the review agreed.")));
    result.append(confidence);
    if (answer.source) {
      const link = el("a", "", new URL(answer.source).hostname.replace(/^www\./, ""));
      link.href = answer.source;
      result.append(row("Source", link));
    }
    if (answer.note) result.append(el("p", "memo-foot", answer.note));
    out.replaceChildren(mast, el("div", "memo-rules"), chain, result);
  }
  answers.forEach(function (answer) {
    const button = el("button", "", answer.input);
    button.type = "button";
    button.append(el("span", "", answer.sent));
    button.addEventListener("click", function () { show(answer); });
    pick.append(button);
  });
  show(answers[0]);
})();
