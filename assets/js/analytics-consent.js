/* SANSH — Consentement Google Analytics 4 */
(function () {
  "use strict";

  var GA_ID = "G-0MS8RBF3ER";
  var STORAGE_KEY = "sansh-analytics-consent-v1";
  var SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
  var analyticsLoaded = false;

  function readConsent() {
    try {
      var record = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (
        record &&
        (record.choice === "accepted" || record.choice === "rejected") &&
        typeof record.date === "number" &&
        record.date <= Date.now() &&
        Date.now() - record.date < SIX_MONTHS
      ) {
        return record.choice;
      }
    } catch (error) {
      // Si le stockage est indisponible, le choix reste à demander.
    }
    return null;
  }

  function storeConsent(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        choice: choice,
        date: Date.now()
      }));
    } catch (error) {
      // Le refus reste applicable dans la page courante.
    }
  }

  function enableAnalytics() {
    // Les essais locaux ne sont jamais comptabilisés.
    if (location.hostname !== "sansh.fr" &&
        location.hostname !== "www.sansh.fr") return;
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    window["ga-disable-" + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 365 * 24 * 60 * 60,
      cookie_update: false
    });

    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" +
      encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function deleteAnalyticsCookies() {
    document.cookie.split(";").forEach(function (item) {
      var name = item.split("=")[0].trim();
      if (!/^(_ga(?:_|$)|_gid$|_gat)/.test(name)) return;
      ["", "; Domain=sansh.fr", "; Domain=.sansh.fr"].forEach(function (domain) {
        document.cookie = name +
          "=; Max-Age=0; Path=/; SameSite=Lax" + domain;
      });
    });
  }

  function closeBanner() {
    var banner = document.querySelector(".sansh-consent");
    if (banner) banner.remove();
  }

  function choose(choice) {
    var wasLoaded = analyticsLoaded;
    storeConsent(choice);

    if (choice === "accepted") {
      enableAnalytics();
    } else {
      window["ga-disable-" + GA_ID] = true;
      deleteAnalyticsCookies();
    }
    closeBanner();

    // Un retrait de consentement décharge aussi la balise déjà active.
    if (choice === "rejected" && wasLoaded) location.reload();
  }

  function showBanner() {
    closeBanner();
    var banner = document.createElement("section");
    banner.className = "sansh-consent";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-labelledby", "sansh-consent-title");
    banner.innerHTML =
      '<h2 id="sansh-consent-title">Un petit mot sur les cookies !</h2>' +
      '<p>SANSH souhaite mesurer la fréquentation du site avec ' +
      'Google Analytics (pages consultées et provenance des visites). ' +
      'Cet outil ne sera activé qu’avec votre accord.</p>' +
      '<p>Vous pouvez modifier votre choix à tout moment. ' +
      '<a href="/mentions-legales/#confidentialite">En savoir plus</a>.</p>' +
      '<div class="sansh-consent-actions">' +
      '<button type="button" data-consent="rejected">Tout refuser</button>' +
      '<button type="button" data-consent="accepted">Tout accepter</button>' +
      '</div>';
    banner.querySelectorAll("[data-consent]").forEach(function (button) {
      button.addEventListener("click", function () {
        choose(button.getAttribute("data-consent"));
      });
    });
    document.body.appendChild(banner);
  }

  function init() {
    var footer = document.querySelector("footer.site .wrap");
    if (footer) {
      var p = document.createElement("p");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sansh-cookies-manage";
      button.textContent = "Gérer les cookies";
      button.addEventListener("click", showBanner);
      p.appendChild(button);
      footer.appendChild(p);
    }

    var choice = readConsent();
    if (choice === "accepted") enableAnalytics();
    else if (choice === null) showBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
