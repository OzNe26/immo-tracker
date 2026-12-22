// Télécharge la « Carte des loyers » (ANIL / ministère du Logement) et la range par département dans data/loyers/<dep>.json
import { mkdirSync, writeFileSync } from 'node:fs';
const BASE = 'https://static.data.gouv.fr/resources/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025/';
const FICHIERS = { a: '20251211-145010/pred-app-mef-dhup.csv', a12: '20251211-144934/pred-app12-mef-dhup.csv', a3: '20251211-144951/pred-app3-mef-dhup.csv', m: '20251211-145039/pred-mai-mef-dhup.csv' };
const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.').replace(/"/g, '')); return isNaN(x) ? null : Math.round(x * 100) / 100; };
async function lire(url){
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' : ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  let txt = buf.toString('utf8'); if (txt.includes('\uFFFD')) txt = buf.toString('latin1');
  const lignes = txt.split(/\r?\n/).filter(Boolean);
  const sep = (lignes[0].match(/;/g) || []).length >= (lignes[0].match(/,/g) || []).length ? ';' : ',';
  const tete = lignes[0].split(sep).map(h => h.replace(/"/g, '').trim().toLowerCase());
  const col = n => tete.findIndex(h => h === n.toLowerCase());
  const iC = col('INSEE_C'), iL = col('LIBGEO'), iP = col('loypredm2'), iLo = col('lwr.IPm2'), iUp = col('upr.IPm2'), iT = col('TYPPRED'), iN = col('nbobs_com');
  if (iC < 0 || iP < 0) throw new Error('Colonnes introuvables : ' + tete.join(','));
  const out = {};
  for (const l of lignes.slice(1)){
    const c = l.split(sep).map(x => x.replace(/"/g, '').trim());
    const code = c[iC]; if (!code) continue;
    out[code.padStart(5, '0')] = { nom: iL >= 0 ? c[iL] : '', p: num(c[iP]), lo: iLo >= 0 ? num(c[iLo]) : null, up: iUp >= 0 ? num(c[iUp]) : null,
      t: iT >= 0 ? (String(c[iT]).toLowerCase().startsWith('commune') ? 'c' : 'm') : null, n: iN >= 0 ? (parseInt(c[iN]) || 0) : null };
  }
  return out;
}
const data = {};
for (const [k, f] of Object.entries(FICHIERS)) data[k] = await lire(BASE + f);
const deps = {};
const codes = new Set(Object.values(data).flatMap(d => Object.keys(d)));
for (const code of codes){
  const dep = code.startsWith('97') ? code.slice(0, 3) : code.slice(0, 2);
  const a = data.a[code], m = data.m[code];
  const e = {};
  if (a) e.a = [a.p, a.lo, a.up, a.t, a.n];
  if (data.a12[code]) e.a12 = data.a12[code].p;
  if (data.a3[code]) e.a3 = data.a3[code].p;
  if (m) e.m = [m.p, m.lo, m.up, m.t, m.n];
  (deps[dep] ||= {})[code] = e;
}
mkdirSync('data/loyers', { recursive: true });
for (const [dep, obj] of Object.entries(deps)) writeFileSync(`data/loyers/${dep}.json`, JSON.stringify(obj));
writeFileSync('data/loyers/info.json', JSON.stringify({ source: 'Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin', millesime: '2025 (biens mis en location au 3e trimestre 2025)', communes: codes.size, maj: new Date().toISOString().slice(0, 10) }));
console.log(`${codes.size} communes, ${Object.keys(deps).length} départements`);
