// Names already typed in one room are offered in the others: the crew on the radar, the players, the people in a split.
import { load } from './play';
export function known() {
  const crew = load('crowdping.v1', null), split = load('crowdping.split', null), seen = new Set(), out = [];
  const add = (n) => { const x = typeof n === 'string' ? n.trim().slice(0, 14) : ''; if (x && !seen.has(x.toLowerCase())) { seen.add(x.toLowerCase()); out.push(x); } };
  add(crew?.me?.name); Object.values(crew?.pings || {}).forEach((p) => add(p?.name)); (Array.isArray(load('hpf_players', [])) ? load('hpf_players', []) : []).forEach(add); (split?.list || []).forEach((s) => (s?.people || []).forEach((p) => add(p?.name)));
  return out.slice(0, 20);
}
