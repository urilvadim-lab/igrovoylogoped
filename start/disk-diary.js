const endpoint = 'https://script.google.com/macros/s/AKfycbyA__rfUetIgyqNxWDK8VS095DEDx2SigDx7TXgPZyowvy79M9E5LI10lcAnawhEWWH/exec';
const utf8 = new TextEncoder();
const allowed = key => ['iglFamily7','iglTeacher10','iglMode19','iglFamily7Last'].includes(key) ||
  /^pupil18:[a-z0-9_-]+$/i.test(key);
const failure = status => Object.assign(Error('Синхронизация дневника временно недоступна.'), {status});

function base64(bytes) {
  let encoded = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    encoded += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(encoded);
}

export async function openDiskDiary(session, request = fetch, initial) {
  const {email, token} = session() || {};
  if (!email || !token) throw failure(401);
  const same = () => session()?.email === email && session()?.token === token;
  const context = rev => utf8.encode('IGL3:' + rev);
  let aes;

  async function send(change) {
    if (!same()) throw failure(401);
    const body = JSON.stringify({email, token, ...change});
    if (body.length > 2705000) throw failure(413);
    const response = await request(endpoint, {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'follow',
      headers:{'Content-Type':'text/plain'}, signal:AbortSignal.timeout(40000), body
    });
    if (!same()) throw failure(401);
    if (!response.ok) throw failure(response.status === 429 ? 429 : 503);
    const result = await response.json();
    if (!same()) throw failure(401);
    if (result.status !== 200) throw failure(result.status || 503);
    if (!Number.isSafeInteger(result.rev) || result.rev < 0) throw failure(503);
    return result;
  }

  async function read() {
    const value = await send({action:'read'});
    if (!/^[a-f0-9]{64}$/.test(value.aes)) throw failure(503);
    const raw = Uint8Array.from(value.aes.match(/../g), hex => parseInt(hex,16));
    aes = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt','decrypt']);
    if (!value.rev) return {rev:0, data:null};
    if (typeof value.blob !== 'string' || value.blob.length > 2700000 || !value.blob.startsWith('D3.')) throw failure(503);
    const bytes = Uint8Array.from(atob(value.blob.slice(3)), char => char.charCodeAt(0));
    const data = await crypto.subtle.decrypt({
      name:'AES-GCM', iv:bytes.slice(0,12), additionalData:context(value.rev)
    }, aes, bytes.slice(12));
    if (!same()) throw failure(401);
    return {rev:value.rev, data:JSON.parse(new TextDecoder().decode(data))};
  }

  let {rev, data} = initial ?? await read();
  let queue = Promise.resolve();
  return {
    data,
    get revision() { return rev; },
    save(snapshot) {
      const current = JSON.stringify(Object.fromEntries(Object.entries(snapshot).filter(([name]) => allowed(name))));
      queue = queue.catch(() => {}).then(async () => {
        if (!aes && (await read()).rev !== rev) throw failure(409);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = new Uint8Array(await crypto.subtle.encrypt({
          name:'AES-GCM', iv, additionalData:context(rev + 1)
        }, aes, utf8.encode(current)));
        const blob = 'D3.' + base64(iv) + base64(encrypted);
        if (blob.length > 2700000) throw failure(413);
        const updated = await send({action:'write', rev, blob});
        if (updated.rev !== rev + 1) throw failure(503);
        rev = updated.rev;
        return rev;
      });
      return queue;
    }
  };
}
