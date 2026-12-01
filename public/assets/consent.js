// Cookie consent (Sandra, 01.12.2026: „Cookies mit Banner“, two equal buttons „Alle zustimmen“ / „Ablehnen“).
// One optional purpose only: with consent, a first-party cookie holds a random number, so the counter (/api/stat) can tell
// how many visits one browser needs before an order. We never link it to an order number, name or email and do not use
// it for advertising; the counts go to our own Worker at Cloudflare (USA), where Analytics Engine keeps them about
// 3 months. Without consent everything stays as before: the count without a number.
// The choice itself is kept in a necessary cookie (otherwise the banner would come back on every page).
// Both cookies last 90 days; then the banner asks again. Proof of consent: worker.js, KV cookieconsent:, 190 days.
// Loaded in the <head> of every page (not deferred), so window.astrostripStat exists before the page scripts run.
(function () {
  // banner wording; a new wording asks everyone again. v1-2026-12-01 was live briefly with „Nur notwendige“ (5a08b37d),
  // v2-2026-12-01 = „Ablehnen“ / „Reject“ (56d2fa70); bumped so everyone who answered v1 is asked again
  var VERSION = 'v2-2026-12-01';
  var CHOICE = 'astrostrip_consent', ID = 'astrostrip_id', DAYS = 90;
  var de = document.documentElement.lang === 'de';

  function cookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? m[1] : null;
  }
  function setCookie(name, value, days) {
    document.cookie = name + '=' + value + '; Max-Age=' + Math.round(days * 86400) + '; Path=/; SameSite=Lax; Secure';
  }
  function choice() { // 'all', 'necessary' or null (not asked yet, older wording, or cookies blocked)
    var c = cookie(CHOICE);
    var m = c && c.match(/^(all|necessary)\.(.+)$/);
    return m && m[2] === VERSION ? m[1] : null;
  }
  function id() {
    if (choice() !== 'all') return null;
    var v = cookie(ID);
    return v && /^[a-f0-9]{32}$/.test(v) ? v : null;
  }
  function newId() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function send(body) {
    // no-referrer: the thanks page has the order number in its address, which must never travel with a count (Soraya, 01.12.2026)
    try { fetch('/api/stat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true, referrerPolicy: 'no-referrer' }).catch(function () {}); } catch (e) {}
  }

  // the only way the pages talk to the counter: adds the number only with consent
  // Since 01.12.2026 („b) Mittelweg“): without consent the browser sends nothing at all; visits, order steps and signups
  // are counted by the server itself (worker.js countPage), the script only adds what needs consent
  window.astrostripStat = function (body) {
    var v = id();
    if (!v) return;
    body.vid = v;
    send(body);
  };

  function decide(c) {
    var v = null;
    // a new number with every consent, so no number outlives the 90 days the texts promise (Soraya, 01.12.2026)
    if (c === 'all') { v = newId(); setCookie(ID, v, DAYS); }
    else setCookie(ID, '', 0); // "Reject" also deletes a number set earlier
    setCookie(CHOICE, c + '.' + VERSION, DAYS);
    // only "Accept all" is reported (with the number; the Worker keeps it as proof of the consent). "Reject" sends
    // nothing: the browser reports nothing without consent (01.12.2026)
    if (v) {
      var body = { event: 'consent', choice: 'all', version: VERSION, vid: v };
      if (typeof window.astrostripFrom === 'string') body.from = window.astrostripFrom; // link of this start page visit
      send(body);
    }
    close();
  }

  var T = de ? {
    label: 'Cookie-Einstellungen',
    // first layer (Sandra, 01.12.2026: „Kurzfassung bauen“): who asks, what for, where, how long, how to change; the full
    // text opens with „Mehr erfahren“ in the same bar, before any choice
    short: 'Bei astro.strip (Sandra Willuweit, Hamburg) zählen wir auf unserem Server, wie viele Besucherinnen kommen, sich für den Newsletter anmelden und bestellen, ohne Namen und ohne E-Mail-Adresse. Dürfen wir zusätzlich ein Cookie mit einer Zufallsnummer setzen? Dann erkennt unser Server, ob du schon einmal hier warst, und dein Browser meldet uns außerdem, was du dir ansiehst: dass du den Rechner benutzt (nie deine Geburtsdaten), welche Beispiel-Readings du anklickst und wie weit du im Bestellformular kommst (nie, was du eingibst). So sehen wir auch, über welchen Instagram- oder TikTok-Post spätere Käuferinnen ursprünglich kamen. Mit deinem Namen oder deiner E-Mail-Adresse verbinden wir die Nummer nie, und für Werbung nutzen wir sie nicht. Die Einträge mit der Nummer speichert Cloudflare (USA), bei dem unsere Website liegt, bis zu drei Monate; das Cookie selbst löscht dein Browser nach 90 Tagen. Lehnst du ab, zählt unser Server weiter nur Besuche, Anmeldungen und Bestellungen wie oben, ohne Zufallsnummer, und die Seite funktioniert genauso wie mit Zustimmung. Deine Wahl kannst du jederzeit unter „Cookie-Einstellungen“ unten auf jeder Seite ändern; ein Widerruf gilt für die Zukunft.',
    expand: 'Mehr erfahren', collapse: 'Weniger anzeigen',
    text: 'Dürfen wir dich mit einem Cookie wiedererkennen, wenn du wiederkommst? Ohne Zustimmung zählt nur unser Server, was er ohnehin erfährt, wenn er dir eine Seite schickt oder ein Formular annimmt: Besuche der Startseite, Anmeldungen zum Newsletter oder zum kostenlosen Leitfaden und die Schritte einer Bestellung. Wählst du „Alle zustimmen“, speichert dein Browser eine Zufallsnummer und schickt sie bei jedem Aufruf unserer Seiten mit; unser Server hängt sie an seine Einträge. Außerdem meldet dein Browser uns dann, dass du den Rechner benutzt hast (ohne deine Geburtsdaten), welche Beispiel-Readings du anklickst und welche Abschnitte des Bestellformulars du anklickst, aber nie, was du eingibst. Bei Besuchen und Rechner-Nutzungen schätzt Cloudflare aus deiner IP-Adresse das Land; bei Besuchen speichern wir dazu die (geschätzte) Sprache der Seite, beim Rechner die Uhrzeit der Nutzung. Mit der Nummer sehen wir, wie viele verschiedene Besucherinnen kommen, über welchen Instagram- oder TikTok-Post spätere Käuferinnen kamen, was sie sich ansehen und nach wie vielen Besuchen sie bestellen. Mit deinem Namen oder deiner E-Mail-Adresse verbinden wir die Nummer nie, und für Werbung nutzen wir sie nicht. Die einzelnen Zählungen mit der Nummer liegen bis zu drei Monate bei unserem Hosting-Anbieter Cloudflare (USA); das Cookie selbst löscht dein Browser nach 90 Tagen. Deine Zustimmung bewahren wir als Nachweis 190 Tage auf. Lehnst du ab, zählt nur unser Server weiter, ohne Zufallsnummer, und dein Browser meldet uns nichts. Stimmst du auf der Startseite zu, meldet dein Browser mit der Zustimmung auch, über welchen Link du gekommen bist. Deine Wahl kannst du jederzeit unter „Cookie-Einstellungen“ unten auf jeder Seite ändern; ein Widerruf gilt für die Zukunft.',
    more: 'Mehr in der Datenschutzerklärung.', imprint: 'Wer wir sind: Impressum.',
    mine: 'Deine Zufallsnummer (notier sie dir und nenne sie hello@astrostrip.com, wenn du Auskunft oder Löschung möchtest): ',
    all: 'Alle zustimmen', necessary: 'Ablehnen',
  } : {
    label: 'Cookie settings',
    short: 'At astro.strip (Sandra Willuweit, Hamburg) our server counts how many visitors come, sign up for the newsletter and order, without names or email addresses. May we also set a cookie with a random number? Then our server can tell whether you have been here before, and your browser also tells us what you look at: that you use the calculator (never your birth data), which sample readings you click and how far you get in the order form (never what you type). This also shows us which Instagram or TikTok post later customers originally came from. We never link the number to your name or email address, and we do not use it for advertising. Cloudflare (USA), where our website is hosted, stores the entries with the number for up to three months; your browser deletes the cookie itself after 90 days. If you click Reject, our server still counts visits, signups and orders as above, but without a random number, and the site works just as it does with consent. You can change your choice at any time under “Cookie settings” at the bottom of every page; withdrawing your consent applies from then on.',
    expand: 'Learn more', collapse: 'Show less',
    text: 'May we use a cookie to recognise you when you come back? Without consent, only our server counts what it learns anyway when it sends you a page or receives a form: visits to the home page, signups for the newsletter or the free guide, and the steps of an order. If you choose “Accept all”, your browser keeps a random number and sends it with every request to our pages; our server adds it to its entries. Your browser then also tells us that you used the calculator (without your birth data), which sample readings you click and which sections of the order form you click into, but never what you type. For visits and calculator uses, Cloudflare estimates your country from your IP address; for visits we also store the (estimated) page language, for the calculator the time of use. With the number we can see how many different visitors come, which Instagram or TikTok post later customers came from, what they look at and after how many visits they order. We never link the number to your name or email address, and we do not use it for advertising. The individual records with the number stay with our hosting provider Cloudflare (USA) for up to three months; your browser deletes the cookie itself after 90 days. We keep a record of your consent for 190 days as proof. If you click Reject, only our server keeps counting, without a random number, and your browser reports nothing to us. If you agree on the home page, your browser also reports with your consent which link brought you there. You can change your choice at any time under “Cookie settings” at the bottom of every page; withdrawing your consent applies from then on.',
    more: 'More in the privacy notice.', imprint: 'Who we are: legal notice.',
    mine: 'Your random number (note it down and send it to hello@astrostrip.com if you want access or erasure): ',
    all: 'Accept all', necessary: 'Reject',
  };

  var box = null;
  // the bar sits over the page end; while it is open the page gets the same space at the bottom, so the footer
  // (legal notice, privacy) and every button stay reachable without answering (Soraya, 01.12.2026)
  function pad() { if (box) document.body.style.paddingBottom = box.offsetHeight + 'px'; }
  // keyboard (Soraya, 01.12.2026): opened from "Cookie settings", focus goes into the bar and back to that button afterwards
  var opener = null;
  function close() {
    if (!box) return;
    box.remove(); box = null; document.body.style.paddingBottom = ''; window.removeEventListener('resize', pad);
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  }
  function open(from) {
    if (box) { box.focus(); return; } // already open (first visit): "Cookie settings" still answers by moving focus there
    opener = from || null;
    box = document.createElement('section');
    box.className = 'consent';
    box.tabIndex = 0; // scrollable with the keyboard when the full text is longer than the screen
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', T.label);
    var p = document.createElement('p');
    var body = document.createElement('span');
    body.textContent = T.short;
    p.appendChild(body);
    p.appendChild(document.createTextNode(' '));
    var more = document.createElement('button'); // full text in place, no extra page, before any choice
    more.type = 'button';
    more.className = 'consent-more';
    more.setAttribute('aria-expanded', 'false');
    more.textContent = T.expand;
    more.addEventListener('click', function () {
      var full = more.getAttribute('aria-expanded') !== 'true';
      body.textContent = full ? T.text : T.short;
      more.textContent = full ? T.collapse : T.expand;
      more.setAttribute('aria-expanded', String(full));
      pad();
    });
    p.appendChild(more);
    p.appendChild(document.createTextNode(' '));
    var a = document.createElement('a');
    a.href = de ? '/datenschutz#cookies' : '/datenschutz#cookies-en';
    a.textContent = T.more;
    p.appendChild(a);
    p.appendChild(document.createTextNode(' '));
    var imp = document.createElement('a'); // who asks (controller), one tap away
    imp.href = '/impressum';
    imp.textContent = T.imprint;
    p.appendChild(imp);
    var row = document.createElement('div');
    row.className = 'consent-buttons';
    [['all', T.all], ['necessary', T.necessary]].forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'consent-btn';
      b.textContent = x[1];
      b.addEventListener('click', function () { decide(x[0]); });
      row.appendChild(b);
    });
    box.appendChild(p);
    // with consent: show the own number, so it can be quoted for access or erasure (Art. 11(2), 15, 17 GDPR; research question 53)
    var own = id();
    if (own) { var n = document.createElement('p'); n.className = 'consent-id'; n.textContent = T.mine + own; box.appendChild(n); }
    box.appendChild(row);
    document.body.appendChild(box);
    pad();
    window.addEventListener('resize', pad);
    if (opener) box.focus();
  }

  function ready() {
    // no valid consent (never asked, older wording, expired): a number left from before is deleted at once
    if (choice() !== 'all' && cookie(ID) !== null) setCookie(ID, '', 0);
    if (choice() === null) open();
    document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); open(b); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
