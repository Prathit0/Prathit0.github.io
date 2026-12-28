// Your choices, your plans and your proof stay in this browser. No account.
const get = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} return v; };
export const loadQ = (d) => ({ ...d, ...get('skills_q', {}) }), saveQ = (q) => put('skills_q', q);
export const plans = () => get('skills_plans', {}), savePlan = (k, p) => { const all = plans(); if (p) all[k] = p; else delete all[k]; return put('skills_plans', all); };
export const loadProof = () => get('skills_proof', { name: '', can: '', city: '', phone: '', mail: '', items: [{ t: '', u: '', d: '' }] }), saveProof = (p) => put('skills_proof', p);
export const tongue = (v) => v ? put('skills_tongue', v) : get('skills_tongue', 'Hindi');
