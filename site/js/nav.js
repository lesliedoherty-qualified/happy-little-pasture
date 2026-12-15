// Test-page menu behaviour. The menu itself is static HTML in each page, so nothing is inserted
// after load; this only sets attributes, which change colours, never sizes, and opens the
// Components popover in the top layer, where it covers the page without moving it.
//
// - Hosted page: marks the environment Piper loaded from (?env=, or the localhost/hosted default
//   in config.js), and keeps the page's other query parameters (install=, docking_*=) when you
//   switch environment.
// - Generated pages: links are static, one file per environment; copied-init toggles are marked here.
// - Booker lab: no Piper, so the switch is disabled.
// - Off localhost (GitHub Pages): only the two QA teams' published pages are available.
// - Self-hosted and Components sub-menus (every page): show and hide the static list, a manual
//   popover, and set the button's aria-expanded. Below 1040px the Menu button opens the whole nav
//   the same way, as a dropdown. Self-hosted holds the four self-hosted head
//   installs (no init, with token, with params, with docking.init()). The list opens in the top layer, so opening it moves
//   nothing and a docked Piper can't cover it.
(function () {
  "use strict";

  // Offers sub-menu (every page), added before Components. Each item reloads this page with
  // ?offer=<location>-<cta>, keeping the other parameters. The local seed (seed-offers.rb in
  // .cursor/projects/pinned-onboarding-rendering/local-team1-qa-flags-2026-11-23/) creates one
  // Offer per value on local team 1; each shows only when its value is in the URL.
  var OFFERS = [
    ["Header", [["header-button", "Button"], ["header-link", "Link"], ["header-form", "Form"]]],
    ["Footer", [["footer-button", "Button"], ["footer-link", "Link"], ["footer-form", "Form"]]],
    ["Popup", [["popup-button", "Button"], ["popup-form", "Form"]]],
    ["Sidebar", [["sidebar-button", "Button"], ["sidebar-form", "Form"]]],
  ];
  (function addOffersMenu() {
    // Before Components specifically: the Self-hosted menu, earlier in the nav, is a menu too.
    var toggle = document.querySelector('[data-nav-menu] [data-nav="components"]');
    var components = toggle && toggle.closest("[data-nav-menu]");
    if (!components || document.getElementById("offers-menu")) return;
    var params = new URLSearchParams(window.location.search);
    var current = params.get("offer");
    var hrefFor = function (value) {
      var next = new URLSearchParams(params);
      if (value) next.set("offer", value);
      else next.delete("offer");
      var query = next.toString();
      return window.location.pathname + (query ? "?" + query : "") + window.location.hash;
    };
    var item = function (value, label) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = hrefFor(value);
      a.textContent = label;
      if ((value || null) === current) a.setAttribute("aria-current", "page");
      li.appendChild(a);
      return li;
    };

    var menu = document.createElement("div");
    menu.className = "site-nav__menu";
    menu.setAttribute("data-nav-menu", "");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "site-nav__toggle";
    button.setAttribute("data-nav", "offers");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "offers-menu");
    button.textContent = "Offers";
    // Component pages (one of Components' items is this page) load no Piper, so an ?offer= would
    // do nothing there, and the page's own controls rewrite the URL without it. aria-disabled,
    // not disabled, like the other disabled menu items: it stays in the accessibility tree and
    // keeps its title. The disclosure below skips it.
    if (components.querySelector('a[aria-current="page"]')) {
      button.setAttribute("aria-disabled", "true");
      button.setAttribute("title", "Offers need Piper: open Hosted or a self-hosted page.");
    }
    var list = document.createElement("ul");
    list.className = "site-nav__dropdown";
    list.id = "offers-menu";
    list.setAttribute("popover", "manual");
    // "None" is marked when no offer is applied, but that isn't a choice the button should show
    // as current; data-menu-none keeps it out of the check below.
    var none = item(null, "None");
    none.firstChild.setAttribute("data-menu-none", "");
    list.appendChild(none);
    OFFERS.forEach(function (group) {
      var heading = document.createElement("li");
      heading.className = "site-nav__dropdown-heading";
      heading.setAttribute("aria-hidden", "true");
      heading.textContent = group[0];
      list.appendChild(heading);
      group[1].forEach(function (offer) {
        var li = item(offer[0], offer[1]);
        li.firstChild.setAttribute("aria-label", group[0] + " " + offer[1].toLowerCase() + " offer");
        list.appendChild(li);
      });
    });
    menu.appendChild(button);
    menu.appendChild(list);
    // Offers comes first: like the page links, it changes how the widget renders; Components
    // are static captures.
    components.insertAdjacentElement("beforebegin", menu);
  })();

  // Self-hosted, Components and Offers sub-menus: disclosures. Click toggles one; Escape, a click
  // outside, focus leaving it or a resize closes it. The button is marked current when one of its
  // items is (Offers' "None" doesn't count).
  var closeSubMenus = [];
  document.querySelectorAll("[data-nav-menu]").forEach(function (menu) {
    var button = menu.querySelector("button[aria-controls]");
    if (button.getAttribute("aria-disabled") === "true") return;
    var list = document.getElementById(button.getAttribute("aria-controls"));
    if (list.querySelector('[aria-current="page"]:not([data-menu-none])')) button.setAttribute("aria-current", "true");

    function isOpen() {
      return button.getAttribute("aria-expanded") === "true";
    }
    function setOpen(open) {
      if (open === isOpen()) return;
      button.setAttribute("aria-expanded", String(open));
      if (!open) return list.hidePopover();
      // Top-layer popovers are fixed to the viewport: put it under the button. The header is
      // sticky, so the button doesn't move while it's open.
      var box = button.getBoundingClientRect();
      list.style.top = Math.round(box.bottom + 8) + "px";
      list.style.left = Math.round(box.left) + "px";
      list.style.minWidth = Math.round(box.width) + "px";
      list.showPopover();
    }
    button.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    menu.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !isOpen()) return;
      setOpen(false);
      button.focus();
    });
    menu.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (isOpen() && !menu.contains(event.target)) setOpen(false);
    });
    window.addEventListener("resize", function () {
      setOpen(false);
    });
    closeSubMenus.push(function () {
      setOpen(false);
    });
  });

  // Compact menu (below 1040px, see site.css): the Menu button opens the whole nav as a
  // top-layer popover under it, above a docked Piper, and the sub-menus open from inside it.
  // The nav only becomes a popover while it's open, so at full width it's the plain menu bar.
  // Whether the compact menu applies comes from the button's own CSS, not matchMedia: docking
  // rewrites the page's @media rules to the docked width, but not window.matchMedia.
  (function () {
    var burger = document.querySelector(".site-nav__burger");
    var nav = burger && document.getElementById(burger.getAttribute("aria-controls"));
    if (!nav) return;
    function isOpen() {
      return burger.getAttribute("aria-expanded") === "true";
    }
    function setOpen(open) {
      if (open === isOpen()) return;
      if (open && getComputedStyle(burger).display === "none") return;
      burger.setAttribute("aria-expanded", String(open));
      if (!open) {
        closeSubMenus.forEach(function (close) {
          close();
        });
        if (nav.matches(":popover-open")) nav.hidePopover();
        nav.removeAttribute("popover");
        nav.style.top = nav.style.left = "";
        return;
      }
      nav.setAttribute("popover", "manual");
      nav.showPopover();
      // Under the button, right edges lined up, kept inside the viewport.
      var box = burger.getBoundingClientRect();
      nav.style.top = Math.round(box.bottom + 8) + "px";
      nav.style.left = Math.round(Math.max(8, box.right - nav.offsetWidth)) + "px";
    }
    burger.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    // Escape closes an open sub-menu first (its own handler), then the menu.
    document.addEventListener(
      "keydown",
      function (event) {
        if (event.key !== "Escape" || !isOpen()) return;
        if (nav.querySelector('.site-nav__toggle[aria-expanded="true"]')) return;
        setOpen(false);
        burger.focus();
      },
      true,
    );
    document.addEventListener("click", function (event) {
      if (isOpen() && !nav.contains(event.target) && !burger.contains(event.target)) setOpen(false);
    });
    nav.addEventListener("focusout", function (event) {
      var next = event.relatedTarget;
      if (next && !nav.contains(next) && !burger.contains(next)) setOpen(false);
    });
    window.addEventListener("resize", function () {
      setOpen(false);
    });
  })();

  var page = document.documentElement.getAttribute("data-page") || "";
  var status = window.PASTURE_STATUS || {};
  var activeEnv = document.documentElement.getAttribute("data-env") || status.env;
  var servedLocally = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(window.location.hostname);
  var envSwitch = document.querySelector("[data-env-switch]");
  var envLinks = envSwitch ? envSwitch.querySelectorAll("[data-env]") : [];

  function disable(node, reason) {
    node.setAttribute("aria-disabled", "true");
    node.setAttribute("title", reason);
    node.removeAttribute("href");
  }

  // Off localhost (GitHub Pages) only the published QA pages exist: send a link to its published
  // page when it has one, and disable the rest (local twins, the test CDN and mock GTM pages).
  if (!servedLocally) {
    document.querySelectorAll("[data-local-only]").forEach(function (link) {
      var published = link.getAttribute("data-published");
      if (published) link.setAttribute("href", activeEnv === "642" ? published.replace(".qa.html", ".642.html") : published);
      else disable(link, "Local only: this page needs local fireball, the test CDN or the mock GTM on localhost.");
    });
  }

  // Visitor state (every test page): point Keep and Reset on load at this URL with only q_state
  // changed, and mark the one in effect. reset-state.js did the reset before Qualified loaded.
  var here = new URLSearchParams(window.location.search);
  var resetting = here.get("q_state") === "false";
  document.querySelectorAll("[data-state-toggle]").forEach(function (link) {
    var reset = link.getAttribute("data-state-toggle") === "reset";
    var next = new URLSearchParams(here);
    if (reset) next.set("q_state", "false");
    else next.delete("q_state");
    link.setAttribute("href", "?" + next.toString());
    if (reset === resetting) link.setAttribute("aria-current", "true");
  });

  // Links to a twin page (environment, CDN, docking-script variant) keep this page's options
  // (?q_state=, ?underNav=, ...) so switching pages doesn't lose them.
  if (window.location.search) {
    document.querySelectorAll("[data-keep-query][href]").forEach(function (link) {
      var href = link.getAttribute("href");
      if (href.indexOf("?") === -1) link.setAttribute("href", href + window.location.search);
    });
  }

  // Generated pages write their menu, environment and variant links statically, one file per
  // environment. Their copied-init toggles depend on the URL, so mark those here: point each at
  // this URL with just that parameter changed, and mark the choice in effect (the URL's override,
  // or the copied init's own value). init-overrides.js applied it before first paint.
  if (document.documentElement.hasAttribute("data-env")) {
    var init = window.__PASTURE_INIT__;
    var current = new URLSearchParams(window.location.search);
    document.querySelectorAll("[data-init-param]").forEach(function (link) {
      var param = link.getAttribute("data-init-param");
      var value = link.getAttribute("data-init-value");
      var next = new URLSearchParams(current);
      next.set(param, value);
      link.setAttribute("href", "?" + next.toString());
      var applied = init && init.applied ? init.applied[init.options[param]] : undefined;
      if (String(applied) === value) link.setAttribute("aria-current", "true");
    });
    return;
  }

  if (page === "hosted") {
    var params = new URLSearchParams(window.location.search);
    envLinks.forEach(function (link) {
      var env = link.getAttribute("data-env");
      var next = new URLSearchParams(params);
      next.set("env", env);
      next.delete("token");
      next.delete("host");
      link.setAttribute("href", "./?" + next.toString());
      if (env === status.env) link.setAttribute("aria-current", "true");
      link.setAttribute("title", "Load Piper from " + env + (env === status.env ? " (current)" : ""));
    });
    // The hosted template starts with local links; generated pages already link to their own team.
    if ((activeEnv === "qa" || activeEnv === "642") && servedLocally) {
      document.querySelectorAll("[data-local-only][href]").forEach(function (link) {
        link.setAttribute("href", link.getAttribute("href").replace(/\.html$/, "." + activeEnv + ".html"));
      });
    }
    // Local fireball isn't reachable from a published page.
    if (!servedLocally) {
      envLinks.forEach(function (link) {
        if (link.getAttribute("data-env") === "local") disable(link, "Local fireball only works from localhost.");
      });
    }
    return;
  }

  envLinks.forEach(function (link) {
    disable(link, "No Piper on this page. Switch environment on the Hosted page.");
  });
})();
