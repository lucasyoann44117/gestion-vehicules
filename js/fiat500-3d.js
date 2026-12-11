// Vue 3D éclatée de la Fiat 500 de Sophie (1.2 8V 69 ch, moteur FIRE, noir nacré).
// Ce module ne fait que construire la voiture : la scène, l'éclaté, le clic et le cadrage sont ceux du T4
// (t4-3d.js), qui l'appelle quand on ouvre la vue 3D de la 500 et lui prête ses outils de dessin.
//
// Repère (le même que le T4) : X vers l'avant, Y vers le haut, Z vers la droite (côté passager), en mètres.
// Origine au sol, au milieu des quatre roues. Empattement 2,30 m, voie 1,41 m.
//
// La carrosserie, les roues et l'habitacle viennent de la maquette « Fiat 500 » de Greenbird3d (Sketchfab, CC BY 4.0),
// nettoyée par outils/modele-3d/traitement-fiat500.js : un maillage par « partie|famille de matière ».
// La mécanique (moteur FIRE, boîte, trains) est dessinée en code, avec les pièces des planches (planches-fiat500.js).

import { piecesMoteur } from './planches-3d.js';
import './planches-fiat500.js';

export const CAISSE = 'modeles/fiat500-caisse.glb';
export const CREDIT = 'Maquette 3D : « Fiat 500 » par Greenbird3d (Sketchfab), CC BY 4.0, modifiée';
// Voiture plus petite que le T4 : on la regarde de plus près.
export const CADRAGE = { rayon: 2.1, eclat: 2.2, hauteur: 0.65 };

const AV = 1.153, AR = -1.153;   // essieux, mesurés sur la maquette
const R_ROUE = 0.30;

export const SYSTEMES = {
  carrosserie: { nom: 'Carrosserie et éclairage', eclat: [0, 2.2, 0] },
  moteur: { nom: 'Moteur 1.2 8V FIRE', eclat: [1.0, 0.55, 0.15] },
  refroidissement: { nom: 'Refroidissement', eclat: [1.6, 0.35, 0] },
  transmission: { nom: 'Embrayage, boîte et cardans', eclat: [0.5, 0.1, -1.1] },
  trainAvant: { nom: 'Train avant et direction', eclat: [0.7, -0.05, 0] },
  trainArriere: { nom: 'Train arrière', eclat: [-0.7, -0.05, 0] },
  roues: { nom: 'Roues et freins', eclat: [0, 0, 0] },
  freinage: { nom: 'Commande de freinage', eclat: [-0.3, 0.5, -1.3] },
  echappement: { nom: 'Échappement et réservoir', eclat: [-0.2, 0, 1.4] },
  electricite: { nom: 'Batterie et électricité', eclat: [0.3, 0.8, -1.3] },
  habitacle: { nom: 'Habitacle', eclat: [-0.2, 1.0, 0] },
};

// Pièces de la maquette : partie -> [zone, nom affiché, organe suivi, éclaté propre (m)].
const PARTIES = {
  'caisse': ['carrosserie', 'Caisse noir nacré', null, [0, 0, 0]],
  'poignees': ['carrosserie', 'Poignées de porte', null, [0, 0.05, 0]],
  'toit': ['carrosserie', 'Toit', null, [0, 0.35, 0]],
  'capot': ['carrosserie', 'Capot', null, [0.3, 0.4, 0]],
  'porte-G': ['carrosserie', 'Porte gauche', null, [0, 0, -0.6]],
  'porte-D': ['carrosserie', 'Porte droite', null, [0, 0, 0.6]],
  'ailes': ['carrosserie', 'Ailes avant', null, [0.2, 0.05, 0]],
  'bouclier-av': ['carrosserie', 'Bouclier avant et calandre', null, [0.55, -0.05, 0]],
  'bouclier-ar': ['carrosserie', 'Bouclier arrière', null, [-0.55, -0.05, 0]],
  'hayon': ['carrosserie', 'Hayon et lunette', null, [-0.45, 0.2, 0]],
  'pare-brise': ['carrosserie', 'Pare-brise', null, [0.3, 0.3, 0]],
  'vitres': ['carrosserie', 'Vitres latérales', null, [0, 0.25, 0]],
  'phares': ['carrosserie', 'Phares et feux de jour', 'f500-ampoules', [0.6, 0.05, 0]],
  'feux-ar': ['carrosserie', 'Feux arrière', 'f500-ampoules', [-0.6, 0.05, 0]],
  'retros': ['carrosserie', 'Rétroviseurs', null, [0, 0.15, 0]],
  'essuie-glaces': ['carrosserie', 'Essuie-glaces', 'f500-essuie-glaces', [0.35, 0.4, 0]],
  'antenne': ['carrosserie', 'Antenne', null, [0, 0.5, 0]],
  'soubassement': ['carrosserie', 'Soubassement', null, [0, -0.3, 0]],
  'embout-echappement': ['echappement', 'Embout d\'échappement', 'f500-echappement', [-0.2, 0, 0]],
  'siege-conducteur': ['habitacle', 'Siège conducteur', null, [0.1, 0.35, -0.45]],
  'siege-passager': ['habitacle', 'Siège passager', null, [0.1, 0.35, 0.45]],
  'banquette': ['habitacle', 'Banquette arrière', null, [-0.4, 0.5, 0]],
  'planche-de-bord': ['habitacle', 'Planche de bord et combiné', null, [0.45, 0.2, 0]],
  'volant': ['habitacle', 'Volant', null, [0.25, 0.35, -0.2]],
  'console': ['habitacle', 'Console et levier de vitesses', null, [0.2, 0.25, 0]],
  'pedalier': ['habitacle', 'Pédalier', null, [0.3, -0.1, -0.2]],
  'garnitures': ['habitacle', 'Garnitures, tapis et plage arrière', null, [0, -0.15, 0]],
};
const ROUES = { AV: 'avant', AR: 'arrière' }, COTES = { G: 'gauche', D: 'droite' };

/**
 * Construit la 500 dans les zones (groupes) préparées par t4-3d.js.
 * o : outils prêtés (THREE, matières M, piece(), matiereMoteur…) ; modele : la maquette chargée, ou null.
 */
export async function construire(o, modele) {
  const catalogue = await chargerCatalogue();
  if (modele) poserMaquette(o, modele);
  construireMecanique(o, catalogue);
  construireChassis(o);
}

async function chargerCatalogue() {
  try {
    const r = await fetch(new URL('diagnostic/planches-fiat500.json', document.baseURI));
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

// ---------- Maquette : carrosserie, roues, habitacle ----------

function matieres(THREE) {
  const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    // Noir nacré : noir profond, paillettes (métal) et vernis brillant.
    peinture: () => new THREE.MeshPhysicalMaterial({ color: 0x0b0c10, metalness: 0.6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 }),
    vitre: () => new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
    pareBrise: () => new THREE.MeshPhysicalMaterial({ color: 0x1a222b, metalness: 0.3, roughness: 0.04, transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
    verreFeu: () => new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.03, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    chrome: () => std(0xd8dde2, 0.15, 1),
    noir: () => std(0x18191b, 0.7),
    gomme: () => std(0x141516, 0.92),
    alu: () => std(0xb9bec4, 0.3, 0.85),
    disque: () => std(0x8e9399, 0.4, 0.8),
    phare: () => std(0xe8eef5, 0.1, 0.3),
    feuRouge: () => std(0xa01010, 0.3),
    clignotant: () => std(0xff8a10, 0.3),
    rouge: () => std(0xb3261e, 0.45),
    sellerie: () => std(0x3a3d42, 0.9),
    interieurFonce: () => std(0x2a2c30, 0.9),
    interieurClair: () => std(0xcfc8bb, 0.9),
  };
}

function poserMaquette({ THREE, piece }, modele) {
  const MAT = matieres(THREE);
  // Regroupe les maillages par partie (« capot|peinture » et « capot|noir » forment le capot).
  const parties = new Map();
  modele.traverse(m => {
    if (!m.isMesh) return;
    const [partie, famille] = m.name.split('|');
    const nom = partie === 'lunette' ? 'hayon' : partie;
    const maillage = new THREE.Mesh(m.geometry, (MAT[famille] ?? MAT.noir)());
    if (!parties.has(nom)) parties.set(nom, new THREE.Group());
    parties.get(nom).add(maillage);
  });
  for (const [partie, groupe] of parties) {
    const roue = partie.match(/^(pneu|jante|frein)-(AV|AR)(G|D)$/);
    if (roue) continue;   // les roues sont posées plus bas, pneu et jante ensemble
    const def = PARTIES[partie] ?? ['carrosserie', partie, null, [0, 0, 0]];
    piece(def[0], partie, def[1], def[2], groupe, def[3]);
  }
  // Roues : le pneu et la jante forment une pièce, le frein une autre.
  for (const essieu of ['AV', 'AR'])
    for (const cote of ['G', 'D']) {
      const s = cote === 'D' ? 1 : -1;
      const roue = new THREE.Group();
      for (const p of ['pneu', 'jante']) if (parties.has(`${p}-${essieu}${cote}`)) roue.add(parties.get(`${p}-${essieu}${cote}`));
      piece('roues', `roue-${essieu}${cote}`, `Pneu et jante ${ROUES[essieu]} ${COTES[cote]}`, essieu === 'AV' ? 'f500-pneus-av' : 'f500-pneus-ar', roue, [0, 0, s * 0.55]);
      if (parties.has(`frein-${essieu}${cote}`))
        piece('roues', `frein-${essieu}${cote}`, essieu === 'AV' ? `Disque et étrier avant ${COTES[cote]}` : `Frein arrière ${COTES[cote]} (tambour)`,
          essieu === 'AV' ? 'f500-plaquettes-av' : 'f500-freins-ar', parties.get(`frein-${essieu}${cote}`), [0, 0, s * 0.3]);
    }
}

// ---------- Mécanique : pièces des planches, posées dans la voiture ----------

// Repère des planches moteur (X le long du vilebrequin, Z vers l'avant) -> repère de la voiture (X vers l'avant, Z à droite).
// C'est la même rotation que pour le T4 : le vilebrequin est en travers, la distribution à droite.
const versVoiture = THREE => new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1);

// Où se trouve l'origine de chaque planche dans la voiture.
const MOTEUR = [1.25, 0.32, 0.05];   // axe du vilebrequin, sous le capot, un peu à droite

function construireMecanique(o, catalogue) {
  const { THREE, groupes } = o;
  const noms = new Map();
  for (const p of catalogue?.planches ?? []) for (const x of p.positions) noms.set(`${p.code}/${x.cle}`, x);
  // Bouchons et poignées de couleur : on garde leur couleur (jaune, beige) plutôt que la matière générique.
  const matiere = (teinte, cle) => typeof teinte === 'number' ? new THREE.MeshStandardMaterial({ color: teinte, roughness: 0.45 }) : o.matiereMoteur(teinte, cle);

  /** Pose les pièces choisies des planches dans une zone, à partir d'une origine et d'un changement de repère. */
  const poser = (zone, selection, origine, matrice, reduction = 0.85) => {
    groupes[zone].position.set(...origine);
    for (const { code, cle, eclat, objet } of piecesMoteur(selection, matiere)) {
      const info = noms.get(`${code}/${cle}`);
      const tourne = new THREE.Group();
      tourne.matrixAutoUpdate = false;
      tourne.matrix.copy(matrice);
      tourne.add(objet);
      // L'éclaté des planches passe dans le repère de la voiture, un peu réduit.
      const e = new THREE.Vector3(...eclat).applyMatrix4(matrice).multiplyScalar(reduction);
      o.piece(zone, `${code}-${cle}`, info?.nom ?? cle, info?.organe ?? null, o.grouper(tourne), e.toArray());
    }
  };

  const vers = versVoiture(THREE);
  poser('moteur', {
    F103: null, F109: null, F115: null, F129: null, F130: null, F903: null,
    F121: ['boitier-thermostat', 'thermostat'],
    F253: ['collecteur', 'joint-collecteur', 'ecran-thermique', 'precatalyseur', 'sonde-lambda-aval'],
  }, MOTEUR, vers);
  poser('refroidissement', { F121: ['radiateur', 'motoventilateur', 'vase-expansion', 'bouchon-vase', 'durites'] }, MOTEUR, vers);
  // Boîte : collée au moteur côté gauche (le volant moteur contre le bloc), arbre en travers comme le vilebrequin.
  poser('transmission', { F301: ['volant-moteur', 'disque-embrayage', 'mecanisme-embrayage', 'butee-embrayage', 'boite-vitesses', 'bouchons-boite'] },
    [MOTEUR[0], MOTEUR[1], MOTEUR[2] - 0.33], vers);
  // Cardans : sur l'axe des roues avant, posés par rapport à l'origine de la zone « transmission ».
  const axeRoues = new THREE.Vector3(AV, R_ROUE, 0).sub(groupes.transmission.position);
  for (const { cle, eclat, objet } of piecesMoteur({ F409: null }, matiere)) {
    const info = noms.get(`F409/${cle}`);
    const tourne = new THREE.Group();
    tourne.matrixAutoUpdate = false;
    tourne.matrix.copy(vers);
    tourne.add(objet);
    const conteneur = o.grouper(tourne);
    conteneur.position.copy(axeRoues);
    o.piece('transmission', `F409-${cle}`, info?.nom ?? cle, info?.organe ?? null, conteneur, new THREE.Vector3(...eclat).applyMatrix4(vers).toArray());
  }
  // Direction : crémaillère derrière l'essieu avant, colonne vers le volant (le volant lui-même vient de la maquette).
  poser('trainAvant', { F419: ['cremaillere', 'soufflets-cremaillere', 'biellettes-direction', 'rotules-direction', 'colonne', 'moteur-assistance'] },
    [AV - 0.12, R_ROUE + 0.06, 0], vers, 0.7);
  // Batterie : à l'avant gauche du compartiment moteur.
  poser('electricite', { Fcapot: ['batterie'] }, MOTEUR, vers, 0.6);
  // Bocal de liquide de frein et lave-glace : ceux du dessin « capot ouvert ».
  poser('freinage', { Fcapot: ['bocal-frein'] }, MOTEUR, vers, 0.6);
  // Les zones « trains » sont recentrées par construireChassis.
}

// ---------- Châssis : trains, commande de freinage, échappement, réservoir ----------

function construireChassis(o) {
  const { THREE, M, boite, cylindre, tube, placer, grouper, piece, groupes } = o;

  // Train avant pseudo McPherson, d'après la planche F407 : côté gauche dessiné, reflété à droite.
  // La zone a été placée par la direction ; on pose le train avant par rapport à elle.
  const decalageAv = new THREE.Vector3(AV, R_ROUE, 0).sub(groupes.trainAvant.position);
  for (const s of [-1, 1]) {
    const cote = s > 0 ? 'droit' : 'gauche';
    const en = (x, y, z) => placer(grouper(), decalageAv.x + x, decalageAv.y + y, decalageAv.z + s * z);
    const triangle = en(-0.05, -0.12, 0.5); triangle.add(boite(0.26, 0.025, 0.28, M.noir(), 0.01));
    piece('trainAvant', `triangle-${s}`, `Triangle avant ${cote}`, null, triangle, [0, -0.15, s * 0.2]);
    const jambe = en(0, 0.22, 0.6);
    jambe.add(cylindre(0.028, 0.36, M.noir()), placer(cylindre(0.016, 0.14, M.acier()), 0, 0.24, 0));
    const spire = new THREE.Mesh(new THREE.TorusKnotGeometry(0.06, 0.006, 80, 6, 1, 7), M.rouge());
    spire.rotation.x = Math.PI / 2; spire.scale.set(1, 1, 1.6); spire.position.y = 0.12;
    jambe.add(spire);
    piece('trainAvant', `amortisseur-av-${s}`, `Amortisseur et ressort avant ${cote}`, 'f500-amortisseurs', jambe, [0, 0.3, s * 0.15]);
    const biellette = en(-0.15, 0.02, 0.52); biellette.add(cylindre(0.008, 0.16, M.acier()));
    piece('trainAvant', `biellette-${s}`, `Biellette de barre stabilisatrice ${cote}`, null, biellette, [-0.2, 0, s * 0.25]);
  }
  const stab = en0(o, decalageAv, -0.18, -0.06, 0); stab.add(cylindre(0.011, 1.0, M.acier(), 'z'));
  piece('trainAvant', 'barre-stab', 'Barre stabilisatrice', null, stab, [-0.3, -0.1, 0]);

  // Train arrière à essieu de torsion.
  groupes.trainArriere.position.set(AR, R_ROUE, 0);
  piece('trainArriere', 'essieu', 'Essieu de torsion', null, grouper(
    placer(boite(0.08, 0.07, 1.15, M.noir(), 0.015), 0.1, -0.02, 0),
    ...[-1, 1].map(s => placer(boite(0.5, 0.06, 0.06, M.noir(), 0.015), 0.3, -0.02, s * 0.58)),
  ), [0, -0.15, 0]);
  for (const s of [-1, 1]) {
    const cote = s > 0 ? 'droit' : 'gauche';
    const spire = new THREE.Mesh(new THREE.TorusKnotGeometry(0.055, 0.006, 80, 6, 1, 7), M.rouge());
    spire.rotation.x = Math.PI / 2; spire.scale.set(1, 1, 1.8);
    piece('trainArriere', `ressort-ar-${s}`, `Ressort arrière ${cote}`, null, placer(grouper(spire), 0.12, 0.12, s * 0.5), [0, 0.3, s * 0.15]);
    piece('trainArriere', `amortisseur-ar-${s}`, `Amortisseur arrière ${cote}`, 'f500-amortisseurs',
      placer(grouper(cylindre(0.024, 0.3, M.noir()), placer(cylindre(0.014, 0.12, M.acier()), 0, 0.2, 0)), -0.1, 0.12, s * 0.56), [-0.25, 0.25, s * 0.2]);
  }

  // Commande de freinage : maître-cylindre et servofrein côté conducteur, contre le tablier.
  const zoneFrein = groupes.freinage;
  const versFrein = new THREE.Vector3(0, 0, 0).sub(zoneFrein.position);
  piece('freinage', 'servofrein', 'Maître-cylindre et servofrein', 'f500-liquide-frein', placer(grouper(
    cylindre(0.1, 0.12, M.noir(), 'x'),
    placer(cylindre(0.022, 0.15, M.alu(), 'x'), 0.13, 0, 0),
  ), versFrein.x + 0.92, versFrein.y + 0.72, versFrein.z - 0.42), [0.15, 0.2, 0]);
  piece('freinage', 'abs', 'Bloc ABS', null, placer(grouper(boite(0.08, 0.07, 0.07, M.alu(), 0.008), placer(boite(0.08, 0.03, 0.07, M.noir(), 0.006), 0, 0.05, 0)),
    versFrein.x + 1.05, versFrein.y + 0.62, versFrein.z + 0.45), [0.1, 0.2, 0.2]);
  piece('freinage', 'cables-frein-main', 'Câbles de frein à main', null, grouper(
    ...[-1, 1].map(s => tube([[versFrein.x + 0.1, versFrein.y + 0.24, versFrein.z], [versFrein.x - 0.5, versFrein.y + 0.2, versFrein.z + s * 0.2], [versFrein.x + AR + 0.05, versFrein.y + R_ROUE + 0.03, versFrein.z + s * 0.6]], 0.005, M.acier())),
  ), [0, -0.1, 0]);

  // Échappement : du catalyseur (derrière le moteur) à la sortie arrière gauche, et réservoir sous la banquette.
  piece('echappement', 'ligne', 'Tube intermédiaire', 'f500-echappement',
    tube([[1.06, 0.2, 0.05], [0.9, 0.17, 0.0], [0.2, 0.17, -0.05], [-0.7, 0.2, -0.1], [-1.05, 0.22, -0.2]], 0.022, M.acier()), [0, -0.05, 0]);
  const silencieux = cylindre(0.09, 0.42, M.acier(), 'z');
  silencieux.scale.set(1.5, 1, 1);
  piece('echappement', 'silencieux', 'Silencieux arrière', 'f500-echappement', placer(grouper(silencieux), -1.25, 0.24, -0.2), [-0.15, 0.05, 0]);
  piece('echappement', 'reservoir', 'Réservoir d\'essence (35 l)', null, grouper(
    placer(boite(0.42, 0.2, 0.7, M.noir(), 0.05), -0.62, 0.3, 0.12),
    placer(cylindre(0.025, 0.3, M.noir(), 'z'), -0.85, 0.45, 0.55),
  ), [0, -0.2, 0.15]);
}

/** Groupe vide placé dans la zone du train avant (repère de l'essieu). */
function en0({ placer, grouper }, decalage, x, y, z) {
  return placer(grouper(), decalage.x + x, decalage.y + y, decalage.z + z);
}
