/* Private adapter: never expose GM storage or a fake chrome object to the page. */
function createUserscriptStorage(gm) {
  const area = namespace => {
    const prefix = 'ipsc-ontario:v1:' + namespace + ':';
    const finish = (promise, callback) => callback ? promise.then(value => { callback(value); return value; }) : promise;
    return {
      get(keys, callback) {
        return finish((async () => {
          const names = keys == null ? (await gm.listValues()).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)) : typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
          const result = {};
          for (const key of names) {
            const fallback = keys && !Array.isArray(keys) && typeof keys === 'object' ? keys[key] : undefined;
            const value = await gm.getValue(prefix + key, fallback);
            if (value !== undefined) result[key] = value;
          }
          return result;
        })(), callback);
      },
      set(values, callback) { return finish((async () => { for (const [key, value] of Object.entries(values)) await gm.setValue(prefix + key, value); })(), callback); },
      remove(keys, callback) { return finish((async () => { for (const key of Array.isArray(keys) ? keys : [keys]) await gm.deleteValue(prefix + key); })(), callback); }
    };
  };
  // "sync" is a compatibility name only. Userscripts stores these on this device.
  return {local: area('local'), sync: area('sync')};
}
if (typeof module !== 'undefined') module.exports = createUserscriptStorage;
