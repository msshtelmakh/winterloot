'use strict';
// A fragment is never part of the HTTP request. Keep the key out of the
// title, navigation history, persistent storage, logs and share payloads.
(() => {
  const panel = document.getElementById('welcome');
  const message = document.getElementById('notice');
  const heading = document.getElementById('heading');
  const retry = document.getElementById('retry');
  function show(title, text, canRetry = false) {
    panel.classList.remove('busy');
    panel.removeAttribute('aria-busy');
    heading.textContent = title;
    message.textContent = text;
    retry.hidden = !canRetry;
  }
  window.addEventListener('hashchange', () => location.reload());
  let fragment = location.hash;
  if (!fragment) return;
  try { history.replaceState(null, '', location.pathname); } catch { /* No persistence needed. */ }
  function invalid() {
    show('Не получилось открыть', 'Отсканируй свой QR-код ещё раз или открой полную ссылку на подарок.');
  }
  if (!/^#[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/.test(fragment)) return invalid();
  if (!window.isSecureContext || !window.crypto?.subtle || !window.DecompressionStream) {
    show('Открой в браузере', 'Открой исходную ссылку в актуальной версии Safari, Chrome или Firefox.');
    return;
  }
  const id = fragment.slice(1, 33);
  let secret = fragment.slice(34);
  fragment = '';
  let key;
  async function unlock() {
    retry.hidden = true;
    panel.classList.add('busy');
    panel.setAttribute('aria-busy', 'true');
    heading.textContent = 'Твой подарок';
    message.textContent = 'Загружаем карточку…';
    if (!key) {
      try {
        const bytes = Uint8Array.from(atob(secret.replace(/-/g,'+').replace(/_/g,'/')+'='), c=>c.charCodeAt(0));
        if (btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'') !== secret) return invalid();
        key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
        bytes.fill(0);
        secret = '';
      } catch { return invalid(); }
    }
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 45000);
    let sealed;
    try {
      const resp = await fetch('./data/'+id+'.bin', {
        cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer',
        redirect:'error', signal:controller.signal
      });
      if (resp.status === 404 || resp.status === 403) return invalid();
      if (!resp.ok) throw new Error();
      sealed = new Uint8Array(await resp.arrayBuffer());
    } catch {
      return show('Загрузка прервалась', 'Проверь соединение с интернетом и попробуй ещё раз.', true);
    } finally { clearTimeout(timer); }
    let content;
    try {
      if (sealed.length < 29 || sealed.length > 10*1024*1024) return invalid();
      const zip = await crypto.subtle.decrypt({
        name:'AES-GCM', iv:sealed.subarray(0,12), tagLength:128,
        additionalData:new TextEncoder().encode('gift-v1:'+id)
      }, key, sealed.subarray(12));
      const stream = new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'));
      const html = await new Response(stream).text();
      // Mount only authenticated, script-free gift markup. Keep the common
      // page's CSP and never execute instructions from the encrypted file.
      const start = html.indexOf('<main>'), end = html.indexOf('</main>');
      if (start < 0 || end <= start) return invalid();
      const tpl = document.createElement('template');
      tpl.innerHTML = html.slice(start, end + 7);
      content = tpl.content;
      if (content.querySelector('script,iframe,object,embed,base,link,meta,form,style') ||
          !content.querySelector('#gift > summary') || !content.querySelector('#sheet')) return invalid();
    } catch { return invalid(); }
    const behavior = document.createElement('script');
    behavior.src = './gift.js';
    behavior.referrerPolicy = 'no-referrer';
    // Keep the loading screen until both the protected content and actions work.
    const gift = content.querySelector('main');
    gift.hidden = true;
    panel.after(content);
    behavior.onerror = () => {
      gift.remove();
      behavior.remove();
      show('Загрузка прервалась', 'Проверь соединение с интернетом и попробуй ещё раз.', true);
    };
    behavior.onload = () => {
      key = null;
      panel.remove();
      gift.hidden = false;
      document.querySelector('#gift > summary').focus({preventScroll:true});
    };
    document.body.append(behavior);
  }
  retry.addEventListener('click', unlock);
  unlock();
})();
