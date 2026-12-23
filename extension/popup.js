const $ = id => document.getElementById(id);
const run = async type => {
  const r = await chrome.runtime.sendMessage({ type });
  $('status').textContent = r.account ? `Connected: ${r.account}` : r.error ? `Not connected: ${r.error}` : 'Disconnected';
};
$('connect').onclick = () => run('connect');
$('disconnect').onclick = () => run('disconnect');
chrome.storage.local.get('enabled').then(({ enabled = true }) => $('enabled').checked = enabled);
$('enabled').onchange = e => chrome.storage.local.set({ enabled: e.target.checked });
run('status');
