import test from 'node:test'; import assert from 'node:assert/strict';
import { addresses, history, normalize, query } from '../extension/gmail.js';
const msg = (to, subject = 'SciOS', label = 'SENT', name = 'To') => ({ labelIds: [label], internalDate: '1', payload: { headers: [{ name, value: to }, { name: 'Subject', value: subject }] } });
const fake = msgs => async p => p.startsWith('messages?') ? { messages: msgs.map((_, i) => ({ id: String(i) })) } : msgs[p.match(/messages\/(\d+)/)[1]];
const count = async (email, msgs) => (await history(email, fake(msgs))).count;
test('never contacted: no alert', async () => assert.equal(await count('a@x.com', []), 0));
test('any subject alerts', async () => assert.equal(await count('a@x.com', [msg('A <a@x.com>', 'RAD'), msg('a@x.com', 'other')]), 2));
test('Cc and Bcc count', async () => assert.equal(await count('a@x.com', [msg('a@x.com', 's', 'SENT', 'Cc'), msg('a@x.com', 's', 'SENT', 'Bcc')]), 2));
test('lookalikes and drafts ignored', async () => assert.equal(await count('a@x.com', [msg('aa@x.com'), msg('a@x.com', 's', 'DRAFT')]), 0));
test('Gmail aliases', () => { assert.equal(normalize('J.Doe+hi@googlemail.com'), 'jdoe@gmail.com'); assert.match(query('j.doe@gmail.com'), /bcc:jdoe@gmail\.com/); });
test('operator injection rejected', () => assert.equal(normalize('a@x.com} in:inbox'), null));
test('auth errors surface', async () => assert.rejects(history('a@x.com', async () => { throw new Error('Gmail API error 401'); }), /401/));
test('address inside a display name ignored', async () => {
  for (const to of ['"a@x.com" <share@docs.com>', '"a@x.com (via Docs)" <share@docs.com>', '"Say \\"hi\\" a@x.com" <b@x.com>', 'a@x.com via Docs <share@docs.com>', '<share@docs.com> (for a@x.com)'])
    assert.equal(await count('a@x.com', [msg(to)]), 0, to);
});
test('every recipient in a header is read', () => assert.deepEqual(
  addresses('"Doe, Jane" <jane@x.com>, plain@x.com, Team: Lee <lee@x.com>, kim@x.com;, "own@x.com" <own@x.com>'),
  ['jane@x.com', 'plain@x.com', 'lee@x.com', 'kim@x.com', 'own@x.com']));
