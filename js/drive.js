// 구글 드라이브 백업 (drive.file 권한: 이 앱이 만든 파일만 보고 씀)
const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const NAME = 'matasaburo-backup.json';
let tok = null, exp = 0;
try {
  const s = JSON.parse(localStorage.getItem('gd') || 'null');
  if (s && s.exp > Date.now()) { tok = s.tok; exp = s.exp; }
} catch (e) { /* 저장소 막힘 */ }

export const hasToken = () => !!tok && Date.now() < exp - 60000;

function loadGis() {
  return new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.oauth2) return res();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = res;
    s.onerror = () => rej(new Error('구글 로그인을 불러오지 못했어요'));
    document.head.appendChild(s);
  });
}

export async function connect(clientId) {
  await loadGis();
  return new Promise((res, rej) => {
    const c = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: r => {
        if (r.error) return rej(new Error(r.error));
        tok = r.access_token;
        exp = Date.now() + (r.expires_in || 3600) * 1000;
        try { localStorage.setItem('gd', JSON.stringify({ tok, exp })); } catch (e) { /* 무시 */ }
        res();
      },
      error_callback: e => rej(new Error(e && e.type || 'popup')),
    });
    c.requestAccessToken({ prompt: '' });
  });
}

export function forget() {
  tok = null; exp = 0;
  try { localStorage.removeItem('gd'); } catch (e) { /* 무시 */ }
}

async function api(url, opt = {}) {
  const r = await fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + tok, ...(opt.headers || {}) } });
  if (r.status === 401) { forget(); throw new Error('auth'); }
  return r;
}

async function findId() {
  const q = encodeURIComponent(`name='${NAME}' and trashed=false`);
  const r = await api(`https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&fields=files(id,modifiedTime)&spaces=drive`);
  if (!r.ok) throw new Error('list ' + r.status);
  const j = await r.json();
  return j.files && j.files[0] ? j.files[0].id : null;
}

export async function upload(text, knownId) {
  let id = knownId || await findId();
  if (id) {
    const r = await api(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: text,
    });
    if (r.ok) return id;
    if (r.status !== 404) throw new Error('upload ' + r.status);
  }
  const b = 'mtsb' + Math.random().toString(36).slice(2);
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: NAME, mimeType: 'application/json' })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${b}--`;
  const r = await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
    method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body,
  });
  if (!r.ok) throw new Error('create ' + r.status);
  return (await r.json()).id;
}

export async function download(knownId) {
  const id = knownId || await findId();
  if (!id) return null;
  const r = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
  if (!r.ok) throw new Error('download ' + r.status);
  return r.text();
}
