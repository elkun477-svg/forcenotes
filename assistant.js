/* ForceNotes assistant launcher.
 * A floating button in the bottom-right corner of every page. Clicking it opens the study chat in a panel
 * that stays open while you read. The chat code (chat.js) is only downloaded the first time it is opened.
 * Hosts without the /api/chat function set chatEnabled:false; if they also set chatElsewhere (a URL), the
 * panel points people to the main site instead of hiding the button. */
(function () {
  var CFG = window.FN_CONFIG || {};
  var live = CFG.chatEnabled !== false;
  if (!live && !CFG.chatElsewhere) return;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  var SVG = 'http://www.w3.org/2000/svg';
  function icon(path, size) {
    var s = document.createElementNS(SVG, 'svg'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVG, 'path'); p.setAttribute('d', path); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.8'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.appendChild(p);
    return s;
  }
  var CHAT = 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5v-7Z M8.5 9.5h7 M8.5 12.5h4';
  var CLOSE = 'M6 6l12 12M18 6L6 18';

  var fab = el('button', 'assistant-fab'); fab.type = 'button';
  fab.setAttribute('aria-label', 'Ask ForceNotes'); fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'assistantPanel');
  var iconChat = icon(CHAT, 22), iconClose = icon(CLOSE, 22); iconClose.style.display = 'none';
  var fabLabel = el('span', 'assistant-fab-label', 'Ask ForceNotes');
  fab.appendChild(iconChat); fab.appendChild(iconClose); fab.appendChild(fabLabel);
  function setFab(openNow) { iconChat.style.display = openNow ? 'none' : ''; iconClose.style.display = openNow ? '' : 'none'; fabLabel.textContent = openNow ? 'Close' : 'Ask ForceNotes'; fab.setAttribute('aria-label', openNow ? 'Close the assistant' : 'Ask ForceNotes'); }

  var panel = el('section', 'assistant-panel'); panel.id = 'assistantPanel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask ForceNotes');
  var head = el('div', 'assistant-head');
  var title = el('div', 'assistant-title');
  title.appendChild(el('strong', '', 'Ask ForceNotes'));
  title.appendChild(el('span', '', live ? 'Live web search · answers cite their sources' : 'The study assistant'));
  var closeBtn = el('button', 'assistant-close'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Close the assistant'); closeBtn.appendChild(icon(CLOSE, 18));
  head.appendChild(title); head.appendChild(closeBtn);
  var body = el('div', 'assistant-body');
  panel.appendChild(head); panel.appendChild(body);

  var mounted = false, chat = null, isOpen = false;

  function intro() {
    var box = el('div', 'assistant-intro');
    var img = el('img', 'assistant-mascot'); img.src = 'null-bug.svg'; img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.width = 44; img.height = 44;
    var txt = el('p', '', 'Stuck on a concept, comparing options, or checking what changed in the latest release? Ask here and I will search the web and the official docs, then answer in plain language.');
    box.appendChild(img); box.appendChild(txt);
    return box;
  }
  function build() {
    body.textContent = '';
    var hello = intro(); body.appendChild(hello);
    chat = window.fnCreateChat({
      mode: 'research',
      placeholder: 'Ask anything about Salesforce…',
      label: 'Your Salesforce question',
      chips: ["What's new in the latest Salesforce release for admins?", 'Flow or Apex: how do I choose?', 'Explain data skew with an example', 'How do I prepare for a Platform Developer I interview?'],
      note: 'Powered by Claude with live web search. Answers can be wrong, so check Salesforce documentation for anything important. Please do not share private or customer data.',
      onFirst: function () { hello.hidden = true; }
    });
    body.appendChild(chat.root);
    if (isOpen) chat.focus();
  }
  function fail() {
    body.textContent = '';
    body.appendChild(el('p', 'assistant-msg', 'The assistant could not load right now. Please check your connection and try again.'));
    mounted = false;
  }
  function mount() {
    if (mounted) return; mounted = true;
    if (!live) {
      body.textContent = '';
      body.appendChild(intro());
      body.appendChild(el('p', 'assistant-msg', 'The assistant runs on the main ForceNotes site, not on this copy of it.'));
      var a = el('a', 'btn btn-primary', 'Open the assistant →'); a.href = CFG.chatElsewhere; a.target = '_blank'; a.rel = 'noopener';
      body.appendChild(a);
      return;
    }
    if (window.fnCreateChat) { build(); return; }
    body.appendChild(el('p', 'assistant-msg', 'Loading the assistant…'));
    var s = document.createElement('script'); s.src = 'chat.js';
    s.onload = function () { if (window.fnCreateChat) build(); else fail(); };
    s.onerror = fail;
    document.head.appendChild(s);
  }

  function open() {
    if (isOpen) return;
    isOpen = true; panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true'); fab.classList.add('is-open'); setFab(true);
    document.body.classList.add('assistant-open');
    var so = document.getElementById('searchOverlay'); if (so) so.hidden = true;
    mount();
    if (chat) setTimeout(function () { chat.focus(); }, 30);
  }
  function close(returnFocus) {
    if (!isOpen) return;
    isOpen = false; panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('is-open'); setFab(false);
    document.body.classList.remove('assistant-open');
    if (returnFocus) fab.focus();
    if (location.hash === '#ask') history.replaceState(null, '', location.pathname + location.search);
  }

  fab.addEventListener('click', function () { if (isOpen) close(true); else open(); });
  closeBtn.addEventListener('click', function () { close(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(true); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#ask"]');
    if (a && a.hash === '#ask') { e.preventDefault(); open(); }
  });
  window.addEventListener('hashchange', function () { if (location.hash === '#ask') open(); });

  function add() {
    document.body.appendChild(panel); document.body.appendChild(fab);
    if (location.hash === '#ask') open();
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);

  window.fnOpenAssistant = open;
})();
