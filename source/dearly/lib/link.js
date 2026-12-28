// Carries a letter inside a link. What follows the # never leaves the phone that opens it.
export const to64 = (u) => { let s = ''; u.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const from64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pipe = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
export async function pack(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); try { const z = await pipe(raw, CompressionStream); if (z.length < raw.length) return 'z' + to64(z); } catch { /* an older phone sends it as it is */ } return 'p' + to64(raw); }
export async function unpack(s) { try { const u = from64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, DecompressionStream) : u)); } catch { return null; } }
