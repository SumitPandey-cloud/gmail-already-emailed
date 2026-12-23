const state = new WeakMap();
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
const day = ms => new Date(ms).toLocaleDateString(undefined, { dateStyle: 'medium' });
function recipients(root) {
  const found = [...root.querySelectorAll('[role="option"][data-hovercard-id*="@"], span[email]')]
    .filter(n => !n.closest('[contenteditable="true"], .mi-box') && n.getClientRects().length)
    .map(n => (n.getAttribute('data-hovercard-id') || n.getAttribute('email')).toLowerCase());
  return [...new Set(found)];
}
function card(email, r) {
  const c = el('div', '', 'mi-card');
  if (r.error) { c.append(el('strong', `MailIntel could not check ${email}`), el('div', r.error)); return c; }
  const last = r.items[0];
  c.append(el('strong', `Previously contacted: ${email}`),
    el('div', `${r.count}${r.more ? '+' : ''} sent. Latest ${day(last.date)}: ${last.subject}`));
  const d = el('details'); d.append(el('summary', 'View history'));
  for (const m of r.items) {
    const a = el('a', `${day(m.date)}: ${m.subject}`);
    a.href = `https://mail.google.com/mail/u/?authuser=${encodeURIComponent(r.account)}#all/${m.threadId}`;
    a.target = '_blank';
    d.append(a, el('small', `From ${m.from} to ${m.to}`));
  }
  c.append(d); return c;
}
async function update(root) {
  const { enabled = true } = await chrome.storage.local.get('enabled');
  const list = enabled ? recipients(root) : [];
  const key = list.join();
  if (state.get(root) === key) return;
  state.set(root, key);
  root.querySelector('.mi-box')?.remove();
  if (!list.length) return;
  const box = el('div', '', 'mi-box'); root.prepend(box);
  for (const email of list) {
    const r = await chrome.runtime.sendMessage({ type: 'check', email }).catch(() => ({ error: 'Reload this Gmail tab.' }));
    if (state.get(root) !== key) return;
    // the Gmail tab title carries the signed-in address
    if (!r.error && !document.title.toLowerCase().includes(r.account.toLowerCase()))
      r.error = `Connected account ${r.account} does not match this Gmail tab.`;
    if (r.error || r.count) box.append(card(email, r));
  }
}
setInterval(() => {
  const roots = new Set([...document.querySelectorAll('div[role="textbox"][contenteditable="true"]')]
    .map(t => t.closest('.M9, [role="dialog"]')).filter(Boolean));
  roots.forEach(update);
}, 1000);
