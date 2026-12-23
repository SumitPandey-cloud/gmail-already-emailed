import { history } from './gmail.js';
const token = async interactive => {
  const r = await chrome.identity.getAuthToken({ interactive });
  if (!r?.token) throw new Error('Not connected');
  return r.token;
};
async function get(path, retry = true) {
  const t = await token(false);
  const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/' + path, { headers: { Authorization: `Bearer ${t}` } });
  if (r.status === 401 && retry) { await chrome.identity.removeCachedAuthToken({ token: t }); return get(path, false); }
  if (!r.ok) throw new Error(`Gmail API error ${r.status}`);
  return r.json();
}
async function handle(msg) {
  if (msg.type === 'connect') await token(true);
  if (msg.type === 'disconnect') {
    const t = await token(false);
    await fetch('https://oauth2.googleapis.com/revoke?token=' + t, { method: 'POST', mode: 'no-cors' });
    await chrome.identity.clearAllCachedAuthTokens();
    return {};
  }
  const account = (await get('profile')).emailAddress;
  return msg.type === 'check' ? { account, ...await history(msg.email, get) } : { account };
}
chrome.runtime.onMessage.addListener((msg, _s, send) => {
  handle(msg).then(send, e => send({ error: e.message }));
  return true;
});
