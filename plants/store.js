// שמירה בתוך הטלפון (IndexedDB). פותחים חיבור לכל פעולה, כי iOS סוגר חיבורים ברקע.
const NAME = "plants-app";

function open() {
  return new Promise((ok, fail) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("state"); r.result.createObjectStore("photos"); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
async function run(mode, work) {
  const db = await open();
  try {
    return await new Promise((ok, fail) => {
      const tx = db.transaction(["state", "photos"], mode);
      const out = work(tx);
      tx.oncomplete = () => ok(out);
      tx.onerror = tx.onabort = () => fail(tx.error);
    });
  } finally { db.close(); }
}

export async function load() {
  const r = await run("readonly", (tx) => ({
    state: tx.objectStore("state").get("main"),
    keys: tx.objectStore("photos").getAllKeys(),
    vals: tx.objectStore("photos").getAll(),
  }));
  return { state: r.state.result || null, photos: new Map(r.keys.result.map((k, i) => [k, r.vals.result[i]])) };
}

// הנתונים והתמונה נשמרים יחד, או שלא נשמר כלום
export const save = (state, { putPhoto, dropPhoto } = {}) =>
  run("readwrite", (tx) => {
    tx.objectStore("state").put(state, "main");
    if (putPhoto) tx.objectStore("photos").put(putPhoto.data, putPhoto.id);
    if (dropPhoto) tx.objectStore("photos").delete(dropPhoto);
  });
