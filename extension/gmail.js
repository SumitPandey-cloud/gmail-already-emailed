const API = 'https://gmail.googleapis.com/gmail/v1/users/me/';
export function normalize(raw) {
  let [local, domain] = String(raw).trim().toLowerCase().split('@');
  if (!domain || !/^[^\s<>{}()"',;:]+$/.test(local + domain)) return null;
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    local = local.split('+')[0].replaceAll('.', ''); domain = 'gmail.com';
  }
  return `${local}@${domain}`;
}
// Only real addresses count, not ones written in a display name or comment,
// such as "ann@x.com (via Docs)" <share@docs.com>.
export const addresses = h => String(h)
  .replace(/"(?:\\.|[^"\\])*"/g, ' ').replace(/\([^()]*\)/g, ' ')
  .split(/[,;]/).map(part => part.match(/<([^<>]*)>/)?.[1] ?? part)
  .flatMap(part => part.match(/[^\s<>,;:"'()]+@[^\s<>,;:"'()]+/g) || []).map(normalize);
export function query(raw) {
  const set = [...new Set([String(raw).trim().toLowerCase(), normalize(raw)])];
  return `in:sent {${set.flatMap(a => [`to:${a}`, `cc:${a}`, `bcc:${a}`]).join(' ')}}`;
}
// get(path) resolves to parsed Gmail API JSON
export async function history(raw, get, limit = 50) {
  const target = normalize(raw);
  if (!target) throw new Error('Invalid email address');
  const items = []; let page = '';
  do {
    const list = await get(`messages?${new URLSearchParams({ q: query(raw), includeSpamTrash: 'true', maxResults: '50', ...(page && { pageToken: page }) })}`);
    const ids = list.messages || [];
    for (let i = 0; i < ids.length && items.length <= limit; i += 10) {
      const batch = await Promise.all(ids.slice(i, i + 10).map(m => get(`messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc&metadataHeaders=Bcc&metadataHeaders=Subject`)));
      for (const m of batch) {
        const h = Object.fromEntries((m.payload?.headers || []).map(x => [x.name.toLowerCase(), x.value]));
        const to = [h.to, h.cc, h.bcc].filter(Boolean).join(', ');
        if (m.labelIds?.includes('SENT') && addresses(to).includes(target))
          items.push({ id: m.id, threadId: m.threadId, date: Number(m.internalDate), subject: h.subject || '(no subject)', from: h.from || '', to });
      }
    }
    page = list.nextPageToken;
  } while (page && items.length <= limit);
  const more = items.length > limit || Boolean(page);
  items.sort((a, b) => b.date - a.date);
  return { count: Math.min(items.length, limit), more, items: items.slice(0, limit) };
}
