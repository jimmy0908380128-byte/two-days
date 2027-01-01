// 資料層：借用外層 App 已經連好的雲端（見 ../cloud.js）
export const isDemo = false;
export async function createStore() {
  const c = await parent.APP.cloud();
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  return {
    async ensureRoom(def) { const r = await c.get(''); if (!r) await c.set('', def); else if (!r.types) await c.merge('', { types: def.types, places: r.places || [] }); },
    onRoom: (cb, err) => c.watchDoc('', d => cb(d || {}), err),
    onRestaurants: (cb, err) => c.watch('restaurants', d => cb(d), err),
    onHistory: (cb, err) => c.watch('history', d => cb([...d].sort((a, b) => b.at - a.at).slice(0, 300)), err),
    updateRoom: p => c.update('', p),
    transactRoom: fn => c.transact(fn),
    addRestaurant: r => c.set('restaurants/' + uid(), r),
    updateRestaurant: (id, r) => c.update('restaurants/' + id, r),
    deleteRestaurant: id => c.del('restaurants/' + id),
    addHistory: h => c.set('history/' + uid(), h),
    deleteHistory: id => c.del('history/' + id)
  };
}
