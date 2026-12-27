// Read-only Google Calendar. The private address is kept in a protected cookie that this page can't read;
// api/agenda.js fetches the calendar with it. Events live in memory only, never in the planner or its backups.
export function calendarFeed({ key, onEvents }) {
  let feeds = [], busy = false, last = 0, note = '', view = null;
  const lists = new Map();
  try { feeds = JSON.parse(localStorage.getItem(key)) || []; } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(feeds.map(({ id, name }) => ({ id, name })))); } catch {} };
  const publish = () => {
    const seen = new Map();
    for (const f of feeds) for (const e of lists.get(f.id) || []) seen.set(JSON.stringify([e.d, e.s, e.e, e.t]), e);
    onEvents([...seen.values()].sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s)));
  };
  const parse = text => new Promise((ok, no) => {
    const w = new Worker(new URL('./agenda-worker.js', import.meta.url), { type: 'module' });
    const end = rows => { clearTimeout(t); w.terminate(); rows ? ok(rows) : no(Error('That calendar couldn’t be read.')); };
    const t = setTimeout(end, 18000);
    w.onmessage = e => end(e.data); w.onerror = e => { e.preventDefault(); end(); };
    w.postMessage({ text });
  });
  async function call(op, id, url) {
    let r;
    try { r = await fetch('/api/agenda', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Toolbox': 'agenda' }, cache: 'no-store', body: JSON.stringify({ op, id, url }) }); }
    catch { throw Error('You’re offline. It will try again when you’re back.'); }
    if (!r.ok) throw Error({ 400: 'That isn’t a Google Calendar address. It ends in basic.ics.', 401: 'Add this calendar again.', 413: 'That calendar is too big to load.', 422: 'Google didn’t open that calendar. Copy the address again.' }[r.status] || 'Couldn’t load it. Try again.');
    if (op !== 'remove') return parse(await r.text());
  }
  async function refresh() {
    if (busy || !feeds.length || document.hidden) return;
    busy = true; draw();
    for (const f of feeds) { try { lists.set(f.id, await call('read', f.id)); delete f.error; } catch (e) { f.error = e.message; } }
    busy = false; last = Date.now(); note = ''; draw(); publish();
  }
  async function add(name, url) {
    if (busy) return;
    const id = crypto.randomUUID().replaceAll('-', '').slice(0, 24);
    busy = true; note = 'Checking your calendar'; draw();
    try { lists.set(id, await call('add', id, url)); feeds.push({ id, name: name || 'My calendar' }); save(); note = 'Connected. It updates every 5 minutes while this is open.'; last = Date.now(); if (view?.isConnected) view.querySelector('details').open = false; publish(); }
    catch (e) { note = e.message; call('remove', id).catch(() => {}); }
    busy = false; draw();
  }
  async function remove(f) {
    try { await call('remove', f.id); feeds = feeds.filter(x => x !== f); lists.delete(f.id); save(); note = 'Removed from this device. Google Calendar is unchanged.'; publish(); }
    catch (e) { note = e.message; }
    draw();
  }
  const make = (p, tag, text, props) => { const n = Object.assign(document.createElement(tag), props); if (text) n.textContent = text; p.append(n); return n; };
  function draw() {
    if (!view?.isConnected) return;
    const typed = [...view.querySelectorAll('input')].map(i => i.value), open = view.querySelector('details')?.open;
    view.replaceChildren();
    for (const f of feeds) {
      const row = make(view, 'div', '', { className: 'cf-row' });
      make(row, 'span', f.name + (f.error ? ': ' + f.error : busy ? ': updating' : ''));
      make(row, 'button', 'Remove', { type: 'button', onclick: () => remove(f) });
    }
    const box = make(view, 'details', '', { open: open ?? !feeds.length });
    make(box, 'summary', feeds.length ? 'Add another calendar' : 'Connect Google Calendar');
    const steps = make(box, 'ol');
    const one = make(steps, 'li', 'On a computer, open ');
    make(one, 'a', 'Google Calendar settings', { href: 'https://calendar.google.com/calendar/u/0/r/settings', target: '_blank', rel: 'noopener' });
    one.append(' and pick your calendar on the left.');
    make(steps, 'li', 'Under Integrate calendar, copy the secret address in iCal format.');
    make(steps, 'li', 'Paste it here. Treat it like a password, since anyone who has it can read your calendar.');
    const form = make(box, 'form');
    const name = make(form, 'input', '', { placeholder: 'Name, such as Personal', maxLength: 42 }); name.setAttribute('aria-label', 'Calendar name');
    const url = make(form, 'input', '', { type: 'password', autocomplete: 'off', placeholder: 'Secret address', required: true }); url.setAttribute('aria-label', 'Secret address');
    make(form, 'button', busy ? 'Checking' : 'Connect', { disabled: busy });
    if (busy && typed.length) { name.value = typed[0]; url.value = typed[1]; }
    form.onsubmit = e => { e.preventDefault(); add(name.value.trim(), url.value.trim()); };
    if (note) make(view, 'p', note).setAttribute('role', 'status');
  }
  if (feeds.length) refresh();
  setInterval(refresh, 3e5);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 6e4) refresh(); });
  return { mount(el) { view = el; note = ''; draw(); }, refresh, get on() { return feeds.length > 0; } };
}
