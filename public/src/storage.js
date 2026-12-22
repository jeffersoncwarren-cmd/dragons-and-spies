// Progress saved on this iPad: levels beaten, gems found, characters won.
const KEY = 'dragons-and-spies.v1';

function load() {
  try { return { cleared: [], gems: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { return { cleared: [], gems: {} }; }
}
const data = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode */ } };

// For grown-ups trying things out: add ?all to the address to open everything.
const openAll = new URLSearchParams(window.location.search).has('all');

export const progress = {
  isCleared: (n) => data.cleared.includes(n),
  isOpen: (n) => openAll || n <= 1 || data.cleared.includes(n - 1),
  hasCharacter: (c) => openAll || !c.unlock || data.cleared.includes(c.unlock),
  clear(n) { if (!data.cleared.includes(n)) { data.cleared.push(n); save(); } },
  gems: (n) => data.gems[n] || [],
  addGem(n, i) { data.gems[n] = [...new Set([...(data.gems[n] || []), i])]; save(); },
};
