// Shared chat client for /tourist and /business. Vanilla JS, no build step.
(function () {
  "use strict";
  var role = document.body.dataset.role;
  if (role !== "tourist" && role !== "business") return;

  // ---------- storage (wrapped: may throw in private mode) ----------
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var sid = lsGet("miami_sid");
  if (!sid) {
    sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
    lsSet("miami_sid", sid);
  }
  var MSGS_KEY = "miami_msgs_" + role;
  var VIEW_KEY = "miami_view_" + role; // what we displayed: [{who, text}]
  var BIZ_KEY = "miami_business_id";

  function loadJSON(k, d) { try { var v = JSON.parse(lsGet(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  var apiMessages = loadJSON(MSGS_KEY, []);
  var view = loadJSON(VIEW_KEY, []);
  var businessId = role === "business" ? lsGet(BIZ_KEY) : null;

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var list = $("messages"), empty = $("empty-chat"), form = $("composer"), input = $("input"), send = $("send");
  var busy = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // Minimal safe markdown: escape first, then **bold**, "- " bullets, paragraphs and line breaks.
  function md(text) {
    var lines = esc(text).split(/\r?\n/), out = [], para = [], items = null;
    function inline(s) { return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>"); }
    function flushPara() { if (para.length) { out.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; } }
    function flushList() { if (items) { out.push("<ul>" + items.map(function (i) { return "<li>" + inline(i) + "</li>"; }).join("") + "</ul>"); items = null; } }
    lines.forEach(function (l) {
      var m = l.match(/^\s*[-*•]\s+(.*)$/);
      if (m) { flushPara(); (items = items || []).push(m[1]); }
      else if (!l.trim()) { flushPara(); flushList(); }
      else {
        flushList();
        var h = l.match(/^#{1,6}\s+(.*)$/);
        para.push(h ? "**" + h[1] + "**" : l);
      }
    });
    flushPara(); flushList();
    return out.join("");
  }

  function bubble(who, text) {
    if (empty) empty.style.display = "none";
    var d = document.createElement("div");
    d.className = "msg " + who;
    if (who === "assistant") d.innerHTML = md(text); else d.textContent = text;
    list.appendChild(d);
    list.scrollTop = list.scrollHeight;
    return d;
  }
  function typing() {
    var d = document.createElement("div");
    d.className = "msg assistant typing";
    d.setAttribute("aria-label", "Typing");
    d.innerHTML = "<i></i><i></i><i></i>";
    list.appendChild(d);
    list.scrollTop = list.scrollHeight;
    return d;
  }
  function save() {
    lsSet(MSGS_KEY, JSON.stringify(apiMessages));
    lsSet(VIEW_KEY, JSON.stringify(view));
  }
  function autosize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 160) + "px"; }

  view.forEach(function (v) { bubble(v.who, v.text); });

  async function sendMessage(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true; send.disabled = true;
    input.value = ""; autosize();
    bubble("user", text);
    view.push({ who: "user", text: text });
    var outgoing = apiMessages.concat([{ role: "user", content: text }]);
    var t = typing();
    try {
      var body = { session_id: sid, messages: outgoing };
      if (businessId) body.business_id = businessId;
      var res = await fetch("/api/chat/" + role, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}
      t.remove();
      if (!res.ok || !data || typeof data.reply !== "string") {
        var err = (data && data.error) || ("The guide didn't answer (HTTP " + res.status + "). Try sending again.");
        bubble("error", err);
        view.pop(); // keep the failed turn out of history so a retry is clean
        if (!input.value) { input.value = text; autosize(); } // let the user resend without retyping
      } else {
        apiMessages = Array.isArray(data.messages) ? data.messages : outgoing;
        bubble("assistant", data.reply);
        view.push({ who: "assistant", text: data.reply });
        if (data.business_id) { businessId = data.business_id; lsSet(BIZ_KEY, businessId); }
      }
      save();
    } catch (e) {
      t.remove();
      view.pop(); save();
      if (!input.value) { input.value = text; autosize(); }
      bubble("error", "Can't reach the server. Check that it's running, then send again.");
    } finally {
      busy = false; send.disabled = false; input.focus();
      afterReply();
    }
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); sendMessage(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMessage(input.value); }
  });
  input.addEventListener("input", autosize);
  document.querySelectorAll(".hint").forEach(function (b) {
    b.addEventListener("click", function () { input.value = b.textContent.trim(); autosize(); input.focus(); });
  });
  $("new-chat").addEventListener("click", function () {
    lsDel(MSGS_KEY); lsDel(VIEW_KEY);
    if (role === "business") lsDel(BIZ_KEY);
    location.reload();
  });

  // mobile chat / panel switch
  document.querySelectorAll(".switch button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.body.classList.toggle("show-side", b.dataset.show === "side");
      document.querySelectorAll(".switch button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
  });

  // ---------- shared rendering ----------
  function money(n) { return n == null ? "" : "$" + (Number.isInteger(n) ? n : Number(n).toFixed(2)); }
  var AV = { open: "Walk right in", busy: "Short wait", full: "Full right now", closed: "Closed today" };
  function todayBlock(td) {
    if (!td) return "";
    var parts = [];
    if (td.dish_of_day) parts.push('<div><span class="dish">Today: ' + esc(td.dish_of_day) + '</span>' +
      (td.dish_price != null ? '<span class="dish-price">' + esc(money(td.dish_price)) + "</span>" : "") + "</div>");
    var b = [];
    if (td.availability) b.push('<span class="badge av-' + esc(td.availability) + '">' + esc(AV[td.availability] || td.availability) + "</span>");
    if (td.weather) b.push('<span class="badge">' + esc(td.weather.replace("-", " ")) + "</span>");
    if (b.length) parts.push('<div class="badges">' + b.join("") + "</div>");
    var notes = [td.availability_note, td.note].filter(Boolean).map(esc).join(" ");
    if (notes) parts.push('<div class="note">' + notes + "</div>");
    return parts.length ? '<div class="today">' + parts.join("") + "</div>" : "";
  }
  function placeCard(p, clickable) {
    var tags = (p.tags || []).slice(0, 5).map(function (t) { return '<span class="tag">' + esc(t.replace(/-/g, " ")) + "</span>"; }).join("");
    var tagName = clickable ? "button" : "div";
    return "<" + tagName + ' class="place"' + (clickable ? ' type="button" data-name="' + esc(p.name) + '"' : "") + ">" +
      '<div class="place-top"><div><h3>' + esc(p.name) + '</h3><div class="meta">' + esc(p.neighborhood_label) +
      " · " + esc(p.category_label) + '</div></div><span class="price">' + esc(p.price) + "</span></div>" +
      '<div class="badges"><span class="badge ' + (p.open_now ? "open" : "closed") + '">' + (p.open_now ? "Open now" : "Closed now") + "</span>" + tags + "</div>" +
      todayBlock(p.today) + "</" + tagName + ">";
  }

  // ---------- tourist: explore panel ----------
  var afterReply = function () {};
  if (role === "tourist") {
    var tabsEl = $("tabs"), cardsEl = $("cards");
    var active = (location.hash || "").slice(1) || "specials";
    async function loadTabs() {
      var sections = [];
      try { var r = await fetch("/api/sections"); if (r.ok) sections = await r.json(); } catch (e) {}
      var tabs = [{ id: "specials", label: "Today's specials", emoji: "✨" }].concat(sections);
      if (!tabs.some(function (t) { return t.id === active; })) active = "specials";
      tabsEl.innerHTML = tabs.map(function (t) {
        return '<button type="button" role="tab" class="tab' + (t.id === "specials" ? " special" : "") + '" data-id="' + esc(t.id) +
          '" aria-selected="' + (t.id === active) + '">' + esc(t.emoji) + " " + esc(t.label) +
          (t.count != null ? '<span class="n">' + esc(t.count) + "</span>" : "") + "</button>";
      }).join("");
    }
    async function loadCards() {
      var url = active === "specials" ? "/api/specials" : "/api/places?category=" + encodeURIComponent(active);
      try {
        var r = await fetch(url);
        if (!r.ok) throw new Error(String(r.status));
        var places = await r.json();
        cardsEl.innerHTML = places.length ? places.map(function (p) { return placeCard(p, true); }).join("") :
          '<div class="panel-empty"><strong>' + (active === "specials" ? "No specials posted yet today" : "Nothing listed here yet") +
          "</strong>" + (active === "specials" ? "Owners post their dish of the day from the Business page." : "Try another section.") + "</div>";
      } catch (e) {
        cardsEl.innerHTML = '<div class="panel-empty"><strong>Listings didn\'t load</strong>Check that the server is running, then reload the page.</div>';
      }
    }
    tabsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".tab");
      if (!b) return;
      active = b.dataset.id;
      tabsEl.querySelectorAll(".tab").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
      loadCards();
    });
    cardsEl.addEventListener("click", function (e) {
      var c = e.target.closest(".place[data-name]");
      if (!c) return;
      input.value = "Tell me about " + c.dataset.name;
      autosize();
      document.body.classList.remove("show-side");
      document.querySelectorAll(".switch button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.show === "chat")); });
      input.focus();
    });
    afterReply = function () { loadTabs(); loadCards(); };
    loadTabs().then(loadCards);
  }

  // ---------- business: listing panel ----------
  if (role === "business") {
    var listingEl = $("listing");
    var DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    var todayKey = new Date().toLocaleDateString("en-US", { weekday: "short", timeZone: "America/New_York" }).toLowerCase(); // "today" = Miami date
    function fmtHours(h) { return h === "closed" ? "Closed" : esc(String(h).replace("-", " – ")); }
    async function loadListing() {
      if (!businessId) return;
      try {
        var r = await fetch("/api/business/" + encodeURIComponent(businessId));
        if (r.status === 404) return;
        if (!r.ok) throw new Error(String(r.status));
        var p = await r.json();
        var hours = p.hours ? '<table class="hours">' + DAYS.map(function (d) {
          return '<tr class="' + (d === todayKey ? "is-today" : "") + '"><td>' + d + "</td><td>" + fmtHours(p.hours[d] || "closed") + "</td></tr>";
        }).join("") + "</table>" : '<p class="muted">No hours yet.</p>';
        var menu = p.menu && p.menu.length ? '<ul class="menu">' + p.menu.map(function (m) {
          return '<li><div><span class="mname">' + esc(m.name) + "</span>" + (m.description ? '<span class="mdesc">' + esc(m.description) + "</span>" : "") +
            '</div><span class="mprice">' + esc(money(m.price)) + "</span></li>";
        }).join("") + "</ul>" : '<p class="muted">No menu items yet. Tell the guide a few signature dishes.</p>';
        var tags = (p.tags || []).map(function (t) { return '<span class="tag">' + esc(t.replace(/-/g, " ")) + "</span>"; }).join("");
        listingEl.innerHTML =
          '<article class="listing"><div class="listing-hero"><span class="live">Live on MCP</span><h3>' + esc(p.name) + "</h3>" +
          '<div class="meta">' + [p.category_label, p.neighborhood_label, p.price].filter(Boolean).map(esc).join(" · ") + "</div></div>" +
          '<div class="listing-body">' +
          (p.address || p.description ? "<div>" + (p.description ? "<p style=\"margin:0 0 6px\">" + esc(p.description) + "</p>" : "") +
            (p.address ? '<p class="addr">' + esc(p.address) + "</p>" : "") + "</div>" : "") +
          "<div><h4>Today</h4>" + (todayBlock(p.today) || '<p class="muted">Nothing posted today. Tell the guide your dish of the day and how busy you are.</p>') + "</div>" +
          "<div><h4>Hours</h4>" + hours + '<div class="badges"><span class="badge ' + (p.open_now ? "open" : "closed") + '">' + (p.open_now ? "Open now" : "Closed now") + "</span>" + tags + "</div></div>" +
          "<div><h4>Menu</h4>" + menu + "</div></div></article>";
      } catch (e) {
        listingEl.innerHTML = '<div class="panel-empty"><strong>Listing didn\'t load</strong>It will refresh after the next reply.</div>';
      }
    }
    afterReply = loadListing;
    loadListing();
  }
})();
