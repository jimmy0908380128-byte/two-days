// 雲端資料：所有頁面（首頁、吃什麼、我家那隻、宜蘭）都用這裡的同一條連線和同一組配對代碼。
// 資料放在 rooms/<配對代碼>/<集合>/<編號>。沒網路時 Firestore 會先存在手機，連上後自己補送。
import { firebaseConfig } from './config.js';
const clean = v => JSON.parse(JSON.stringify(v));

export async function connect(code) {
  const [{ initializeApp }, fs] = await Promise.all([import('./lib/firebase-app.js'), import('./lib/firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig);
  let db;
  try {
    db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager(), cacheSizeBytes: 120e6 }) });
  } catch { db = fs.getFirestore(app); }
  const D = p => p ? fs.doc(db, 'rooms', code, ...p.split('/')) : fs.doc(db, 'rooms', code);
  return {
    // cb(文件陣列, 是不是只來自手機快取)
    watch: (col, cb, err) => fs.onSnapshot(fs.collection(db, 'rooms', code, col), q => cb(q.docs.map(d => ({ ...d.data(), id: d.id })), q.metadata.fromCache), err || (() => {})),
    watchDoc: (p, cb, err) => fs.onSnapshot(D(p), s => cb(s.data(), s.metadata.fromCache), err || (() => {})),
    set: (p, v) => fs.setDoc(D(p), clean(v)),
    merge: (p, v) => fs.setDoc(D(p), clean(v), { merge: true }),
    update: (p, v) => fs.updateDoc(D(p), clean(v)),
    del: p => fs.deleteDoc(D(p)),
    get: async p => (await fs.getDoc(D(p))).data(),
    list: async col => (await fs.getDocs(fs.collection(db, 'rooms', code, col))).docs.map(d => ({ ...d.data(), id: d.id })),
    transact: fn => fs.runTransaction(db, async t => { const s = await t.get(D('')), x = fn(clean(s.data() || {})); if (x) t.update(D(''), clean(x)); return x; })
  };
}

// 給「我家那隻」和「宜蘭」用的介面，寫法和它們原本的資料庫一樣
export const asDb = (cloud, map) => ({
  doc(p) { const [c, id] = p.split('/'), q = map[c] + '/' + id; return { set: v => cloud.set(q, v), delete: () => cloud.del(q) }; },
  collection: c => ({ onSnapshot: (f, e) => cloud.watch(map[c], (docs, cache) => f({ metadata: { fromCache: cache }, docs: docs.map(({ id, ...v }) => ({ id, data: () => v })) }), e) })
});
