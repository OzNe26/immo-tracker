// Robot ImmoTrack : fait noter chaque annonce par Claude et range l'avis dans Firebase.
// Lancé par GitHub Actions (.github/workflows/avis-ia.yml). Node 20+, aucune dépendance.
const DB = 'https://immotrack-c3272-default-rtdb.europe-west1.firebasedatabase.app/immotrack';
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-5-5';
const MAX_PAR_PASSAGE = 15;

if (!KEY) { console.log("Pas de clé ANTHROPIC_API_KEY : ajoutez-la dans Settings → Secrets → Actions du dépôt."); process.exit(0); }

const get = async p => (await fetch(`${DB}/${p}.json`)).json();
const put = async (p, v) => { const r = await fetch(`${DB}/${p}.json`, { method: 'PUT', body: JSON.stringify(v) }); if (!r.ok) throw new Error('Firebase ' + r.status); };

// Empreinte des infos qui comptent : si elles changent, Claude refait son avis
function empreinte(b) {
  const s = JSON.stringify([b.titre, b.type, b.ville, b.prixAffiche, b.prixNegocie, b.surface, b.pieces, b.dpe, b.strategie,
    (b.travaux || []).map(t => [t.poste, t.cout]), b.loyer, b.prixRevente, b.descriptionAnnonce, b.dvf?.median, b.prixM2Marche,
    Object.entries(b.checklist || {}).filter(([, v]) => v?.s).map(([k, v]) => [k, v.s, v.c])]);
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return String(h);
}

function fiche(b) {
  const prix = b.prixNegocie || b.prixAffiche;
  const travaux = (b.travaux || []).reduce((s, t) => s + (Number(t.cout) || 0), 0);
  const pb = Object.entries(b.checklist || {}).filter(([, v]) => v?.s === 'bad' || v?.s === 'warn').map(([k, v]) => `${k} (${v.s === 'bad' ? 'problème' : 'à surveiller'}${v.c ? ' : ' + v.c : ''})`);
  return {
    titre: b.titre, type: b.type, ville: b.ville, codePostal: b.adresse, strategie: b.strategie,
    prix, prixM2: prix && b.surface ? Math.round(prix / b.surface) : null, surface: b.surface, pieces: b.pieces, dpe: b.dpe || 'inconnu',
    prixM2MarcheLocal: b.dvf?.median ? Math.round(b.dvf.median) : (b.prixM2Marche || null),
    travauxPrevus: travaux || null, renovation: b.renoDescription || null,
    loyerMensuelEstime: b.loyer || null, prixReventeEstime: b.prixRevente || null,
    pointsVisite: pb.length ? pb : null,
    description: (b.descriptionAnnonce || '').slice(0, 2500) || null,
  };
}

async function demanderAClaude(b) {
  const prompt = `Tu es un investisseur immobilier expérimenté en France (location et achat-revente). Évalue cette annonce pour deux jeunes investisseurs qui débutent, basés à Reims.
Note-la sur 10 comme opportunité d'investissement (10 = excellente affaire, 5 = moyenne, 0 = à fuir), en tenant compte : du prix au m² (et du prix du marché local s'il est fourni), du DPE (interdictions de location : G depuis 2025, F en 2028, E en 2034) et du coût de rénovation énergétique, de l'état et des travaux, du potentiel locatif et de revente, de l'emplacement, et des signaux d'alerte dans la description.
Sois honnête et concret, sans inventer de chiffres qui ne sont pas dans les données ; si une info manque, dis-le.

Données du bien (JSON) :
${JSON.stringify(fiche(b), null, 1)}

Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour :
{"note": nombre de 0 à 10 avec une décimale, "resume": "1 à 2 phrases", "pointsForts": ["…"], "risques": ["…"], "conseilNego": "1 phrase", "aVerifier": ["…"]}`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: 900, messages: [{ role: 'user', content: prompt }] }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`API Claude ${r.status} : ${j.error?.message || JSON.stringify(j).slice(0, 200)}`);
  const txt = (j.content || []).map(c => c.text || '').join('');
  const m = txt.match(/\{[\s\S]*\}/); if (!m) throw new Error('Réponse illisible : ' + txt.slice(0, 200));
  const a = JSON.parse(m[0]);
  a.note = Math.max(0, Math.min(10, Math.round(Number(a.note) * 10) / 10));
  return a;
}

const brut = await get('state');
if (typeof brut !== 'string') { console.log('Aucun bien dans la base.'); process.exit(0); }
const st = JSON.parse(brut);
const avis = (await get('ai')) || {};
let faits = 0;
for (const b of st.biens || []) {
  if (st.deleted?.[b.id] && new Date(st.deleted[b.id]) >= new Date(b.updatedAt)) continue;
  if (!b.titre && !b.prixAffiche) continue;
  const h = empreinte(b);
  if (avis[b.id]?.hash === h) continue;
  if (faits >= MAX_PAR_PASSAGE) { console.log('Limite atteinte, la suite au prochain passage.'); break; }
  try {
    const a = await demanderAClaude(b);
    await put(`ai/${b.id}`, { ...a, hash: h, date: new Date().toISOString(), modele: MODEL });
    console.log(`✓ ${b.titre} → ${a.note}/10`);
    faits++;
  } catch (e) { console.error(`✗ ${b.titre} : ${e.message}`); }
}
// Ménage : avis de biens supprimés
const ids = new Set((st.biens || []).map(b => b.id));
for (const id of Object.keys(avis)) if (!ids.has(id)) await put(`ai/${id}`, null);
console.log(`Terminé : ${faits} avis rédigé(s).`);
