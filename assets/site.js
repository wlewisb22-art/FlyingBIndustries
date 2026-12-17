(function () {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('.nav-menu');
  const closeMenu = () => {
    if (!nav || !menuButton) return;
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    nav.querySelectorAll('.dropdown.open').forEach((d) => {
      d.classList.remove('open');
      const t = d.querySelector('.dropdown-toggle');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // Close the mobile menu after choosing a link (matters for same-page links like Examples).
    nav.querySelectorAll('a:not(.dropdown-toggle)').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  document.querySelectorAll('.dropdown-toggle').forEach((toggle) => {
    toggle.addEventListener('click', (event) => {
      if (window.matchMedia('(max-width: 940px)').matches) {
        event.preventDefault();
        const open = toggle.closest('.dropdown').classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    });
  });

  const params = new URLSearchParams(window.location.search);
  const qr = params.get('qr');
  if (qr) {
    document.body.classList.add('qr-visitor');
    const tellLink = document.getElementById('qr-tell-link');
    // Older printed golf balls use ?qr=1&ball=ID; newer items may put the ID in qr itself.
    const ball = params.get('ball') || '';
    const itemId = (qr === '1' || qr.toLowerCase() === 'true') ? ball : qr;
    if (tellLink) {
      const subject = encodeURIComponent('I scanned a Flying B custom item');
      const body = encodeURIComponent(`Hi Flying B,\n\nI scanned one of your custom items.\n\nQR / item ID: ${itemId || 'generic'}\nWhere I found it or saw it:\n\nMy name:\n\nThanks!`);
      tellLink.href = `mailto:orders@flyingbindustries.com?subject=${subject}&body=${body}`;
    }
    try {
      params.delete('qr');
      params.delete('ball');
      const cleanQuery = params.toString();
      const cleanUrl = window.location.pathname + (cleanQuery ? '?' + cleanQuery : '') + window.location.hash;
      window.history.replaceState(null, '', cleanUrl);
    } catch (e) {}
    if (typeof gtag === 'function') {
      try { gtag('event', 'qr_visit', { event_category: 'qr', event_label: itemId || 'generic' }); } catch (e) {}
    }
  }
})();

function dismissQrBanner() {
  document.body.classList.remove('qr-visitor');
}

const QUOTE_EMAIL = 'orders@flyingbindustries.com';

function buildQuoteText(data) {
  const v = (k) => (data.get(k) || '').toString().trim();
  return [
    'Hi Flying B Industries,',
    '',
    "I'd like a quote for a custom project.",
    '',
    '===== PROJECT =====',
    `Project type: ${v('projectType')}`,
    `Item/material: ${v('item')}`,
    `Quantity: ${v('quantity')}`,
    `Approx. size / print area: ${v('size')}`,
    `Indoor or outdoor use: ${v('environment')}`,
    `Needed by: ${v('deadline')}`,
    '',
    '===== ARTWORK / DESIGN =====',
    `Artwork status: ${v('artwork')}`,
    `Colors / finish preferences: ${v('finish')}`,
    '',
    '===== CONTACT / SHIPPING =====',
    `Name: ${v('name')}`,
    `Email: ${v('email')}`,
    `Phone: ${v('phone')}`,
    `Shipping address or city/state: ${v('shipping')}`,
    '',
    '===== NOTES =====',
    v('notes'),
    '',
    'Please attach any logo, photo, screenshot, sketch, or reference image before sending.',
    'Thanks!'
  ].join('\n');
}

function buildQuoteEmail(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const text = buildQuoteText(data);
  const subject = `Custom Project Quote Request - ${data.get('projectType') || 'Flying B'}`;

  // Show a fallback with the finished request, in case no email app opens
  // (common on computers that use webmail like Gmail or Outlook.com).
  const result = document.getElementById('quote-result');
  const output = document.getElementById('quote-result-text');
  if (result && output) {
    output.textContent = `Subject: ${subject}\n\n${text}`;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    result.focus({ preventScroll: true });
  }
  if (typeof gtag === 'function') {
    try { gtag('event', 'quote_email_opened', { event_category: 'quote', event_label: data.get('projectType') || '' }); } catch (e) {}
  }
  window.location.href = `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

function copyQuoteText(button, sourceId) {
  const source = document.getElementById(sourceId);
  if (!source) return;
  const done = () => {
    const old = button.textContent;
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = old; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(source.innerText).then(done).catch(() => selectText(source));
  } else {
    selectText(source);
  }
}

function selectText(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  alert('Press Ctrl+C (or Cmd+C) to copy the highlighted text.');
}

function copyQuoteTemplate(button) {
  copyQuoteText(button, 'quote-template');
}
