// IndexedDB 래퍼: kv(앱 상태), photos(사진 Blob)
let dbp = null;
function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('matasaburo', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('kv');
      d.createObjectStore('photos');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function tx(store, mode, fn) {
  dbp = dbp || open();
  return dbp.then(d => new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req ? req.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
}
export const get = (k, store = 'kv') => tx(store, 'readonly', s => s.get(k));
export const put = (k, v, store = 'kv') => tx(store, 'readwrite', s => s.put(v, k));
export const del = (k, store = 'kv') => tx(store, 'readwrite', s => s.delete(k));
export const clear = (store) => tx(store, 'readwrite', s => s.clear());
