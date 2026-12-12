// Planches éclatées de la Fiat 500 1.2 8V 69 ch (moteur FIRE 169A4.000), rangées comme le catalogue
// de pièces Fiat (ePER). Mêmes briques de dessin et même rendu « dessin technique » que les planches du T4
// (planches-3d.js), qui les reçoit ici par ajouterPlanches.
//
// Repère « moteur », partagé par les planches du moteur pour les monter ensemble (vue « Moteur complet ») :
//   X le long du vilebrequin (+X côté distribution, à droite de la voiture), Y vers le haut,
//   Z vers l'avant de la voiture (côté radiateur). Unités en mètres, origine sur l'axe du vilebrequin.
// Implantation a priori (à confirmer sur une photo capot ouvert) : admission devant, échappement derrière,
// boîte à gauche (côté conducteur), batterie à gauche, boîtier de filtre à air posé sur le moteur.
//
// Les codes commencent par F (F103, F109…) pour ne jamais se mélanger avec ceux du T4.

import { outils, ajouterPlanches } from './planches-3d.js';

const { THREE, a, g, cyl, boite, tour, tuyau, tore, extrude, versPlanX, engrenage, poulie, galet, vis, ressort,
  courroie, carterSur, plaqueTrouee, cadre, sphere, soufflet, amortisseur, plat, panneau, siege, pedale } = outils;

// ---------- Cotes du FIRE 1.2 8V (4 cylindres en ligne, alésage 70,8 mm, course 78,9 mm) ----------
const CYL = [-0.117, -0.039, 0.039, 0.117];   // axes des 4 cylindres
const Y_AAC = 0.30;                            // arbre à cames unique en tête (8 soupapes)
const X_DISTRI = 0.215, X_ACC = 0.25;          // plans de la courroie de distribution et de la courroie d'accessoires
// Courroie de distribution : pignon de vilebrequin, poulie d'arbre à cames, galet tendeur, pompe à eau
// (sur le FIRE 8V, la pompe à eau est entraînée par la courroie de distribution : on les change ensemble).
const CERCLES_DISTRI = [[0, 0, 0.03], [0, Y_AAC, 0.055], [0.06, 0.16, 0.024], [-0.07, 0.09, 0.032]];
// Courroie d'accessoires : poulie de vilebrequin, alternateur, compresseur de clim.
const CERCLES_ACC = [[0, 0, 0.05], [0.10, 0.20, 0.028], [0.10, -0.09, 0.045]];

// Couleurs des bouchons et bocaux, comme sur la voiture (plastique jaune, noir, beige translucide).
const JAUNE = 0xf2c200, BEIGE = 0xe6cfa3, BLANC_BOCAL = 0xeeeae0;

const PIECES = {
  // F103 — Bloc, culasse et supports
  'F103': {
    'bloc': { eclat: [0, -0.14, 0], faire: () => g(
      a(boite(0.40, 0.25, 0.22, 'moyen', 0.01), 0, 0.105, 0),
      CYL.map(x => a(cyl(0.036, 0.004, 'clair', 'y', 32), x, 0.232, 0)),
      [-0.078, 0, 0.078].map(x => a(boite(0.01, 0.2, 0.225, 'moyen', 0.003), x, 0.09, 0))) },
    'joint-culasse': { eclat: [0, -0.02, 0], faire: () => a(plaqueTrouee(0.40, 0.21, CYL.map(x => [x, 0, 0.037]), 0.003, 'fonce'), 0, 0.2335, 0) },
    'culasse': { eclat: [0, 0.09, 0], faire: () => g(a(boite(0.41, 0.09, 0.21, 'clair', 0.008), 0, 0.28, 0), CYL.map(x => a(cyl(0.012, 0.01, 'moyen', 'y', 16), x, 0.33, 0.02))) },
    'arbre-cames': { eclat: [0, 0.24, 0], faire: () => {
      const arbre = a(cyl(0.012, 0.44, 'clair', 'x', 20), 0, Y_AAC, -0.02);
      // Deux cames par cylindre (une admission, une échappement) : 8 soupapes.
      const cames = CYL.flatMap((x, i) => [-0.018, 0.018].map((dx, j) => {
        const f = new THREE.Shape();
        for (let k = 0; k <= 40; k++) { const t = (k / 40) * Math.PI * 2, r = 0.017 + 0.009 * Math.max(0, Math.cos(t)) ** 3; if (k === 0) f.moveTo(r * Math.cos(t), r * Math.sin(t)); else f.lineTo(r * Math.cos(t), r * Math.sin(t)); }
        const m = extrude(f, 0.01, 'clair');
        m.rotation.y = Math.PI / 2;
        m.rotation.x = (i * 2 + j) * 1.3;
        return a(g(m), x + dx, Y_AAC, -0.02);
      }));
      return g(arbre, cames);
    } },
    'soupapes': { eclat: [0, 0.16, 0], faire: () => g(CYL.flatMap(x => [[-0.018, 0.04], [0.018, -0.04]].map(([dx, dz]) =>
      a(g(cyl(0.004, 0.09, 'moyen', 'y', 10), a(cyl(0.014, 0.003, 'clair', 'y', 20), 0, -0.045, 0), a(ressort(0.009, 0.03, 5, 0.0015), 0, 0.02, 0)), x + dx, 0.29, dz * 0.5)))) },
    'joint-couvre': { eclat: [0, 0.32, 0], faire: () => a(cadre(0.38, 0.15, 0.01, 0.004), 0, 0.327, 0) },
    'couvre-culasse': { eclat: [0, 0.42, 0], faire: () => g(
      a(boite(0.38, 0.05, 0.15, 'fonce', 0.015), 0, 0.355, 0),
      [-0.14, -0.05, 0.05, 0.14].map(x => a(cyl(0.007, 0.008, 'moyen', 'y', 6), x, 0.384, -0.05))) },
    'supports-moteur': { eclat: [0, -0.26, 0.08], faire: () => g(
      // Support hydraulique côté distribution, support côté boîte, biellette anti-couple en bas.
      a(g(a(boite(0.07, 0.02, 0.1, 'clair', 0.004), 0, 0, 0), a(cyl(0.035, 0.05, 'gomme'), 0, 0.035, 0)), 0.26, 0.22, -0.02),
      a(g(a(boite(0.07, 0.02, 0.1, 'clair', 0.004), 0, 0, 0), a(cyl(0.03, 0.04, 'gomme'), 0, 0.03, 0)), -0.36, 0.2, -0.02),
      a(g(a(boite(0.04, 0.025, 0.16, 'moyen', 0.005), 0, 0, 0), a(cyl(0.02, 0.03, 'gomme', 'x'), 0, 0, -0.08)), -0.05, -0.13, -0.16)) },
  },

  // F109 — Distribution
  'F109': {
    'courroie-distribution': { eclat: [0.36, 0, 0], faire: () => courroie(CERCLES_DISTRI, X_DISTRI + 0.012, 0.02) },
    'galet-tendeur': { eclat: [0.24, 0.06, 0.12], faire: () => a(galet(0.024, 0.024), X_DISTRI, 0.16, 0.06) },
    'poulie-aac': { eclat: [0.14, 0.05, 0], faire: () => a(versPlanX(engrenage(0.055, 32, 0.022)), X_DISTRI, Y_AAC, 0) },
    'pignon-vilo': { eclat: [0.14, -0.05, 0], faire: () => a(versPlanX(engrenage(0.03, 18, 0.022)), X_DISTRI, 0, 0) },
    'pompe-eau': { eclat: [0.18, 0, -0.14], faire: () => g(
      a(versPlanX(engrenage(0.032, 19, 0.02, 'clair', 0.005)), X_DISTRI, 0.09, -0.07),
      a(cyl(0.04, 0.05, 'clair', 'x'), X_DISTRI - 0.035, 0.09, -0.07)) },
    'carter-distribution': { eclat: [0.52, 0, 0], faire: () => carterSur(CERCLES_DISTRI, X_DISTRI + 0.04, 0.018, 0.005, 'verre') },
    'poulie-vilo': { eclat: [0.62, -0.03, 0], faire: () => g(a(poulie(0.05, 0.022, 'clair', 4), X_ACC, 0, 0), a(vis(0.007, 0.025, 'x'), X_ACC + 0.02, 0, 0)) },
  },

  // F115 — Lubrification
  'F115': {
    'bouchon-huile': { eclat: [0, 0.18, 0], faire: () => a(tour([[0, 0], [0.022, 0], [0.022, 0.012], [0.016, 0.02], [0, 0.022]], JAUNE), 0.09, 0.38, 0.02) },
    'jauge': { eclat: [0, 0.3, 0.08], faire: () => g(tuyau([[-0.12, 0.0, 0.12], [-0.13, 0.22, 0.14], [-0.13, 0.4, 0.14]], 0.003, 'moyen'), a(tore(0.012, 0.004, JAUNE, 'z'), -0.13, 0.42, 0.14)) },
    'filtre-huile': { eclat: [0, -0.04, 0.24], faire: () => { const f = g(cyl(0.038, 0.08, 'moyen', 'y', 40), a(tour([[0, 0], [0.04, 0], [0.04, 0.012], [0, 0.012]], 'clair'), 0, 0.04, 0)); f.rotation.x = 1.1; return a(g(f), 0.04, 0.02, 0.15); } },
    'joint-carter': { eclat: [0, -0.1, 0], faire: () => a(cadre(0.38, 0.2, 0.01, 0.003), 0, -0.022, 0) },
    'carter-huile': { eclat: [0, -0.2, 0], faire: () => {
      const f = new THREE.Shape([[-0.19, 0], [0.19, 0], [0.19, -0.05], [0.06, -0.12], [-0.15, -0.12], [-0.19, -0.05]].map(([u, v]) => new THREE.Vector2(u, v)));
      return a(g(extrude(f, 0.2, 'moyen')), 0, -0.024, 0);
    } },
    'bouchon-vidange': { eclat: [0, -0.36, 0], faire: () => a(vis(0.008, 0.016), -0.06, -0.15, 0) },
    'pompe-huile': { eclat: [0.1, -0.08, 0.16], faire: () => g(a(boite(0.03, 0.1, 0.1, 'clair', 0.006), 0.19, 0, 0.02), a(versPlanX(engrenage(0.03, 9, 0.01, 'moyen', 0.008)), 0.2, 0, 0.02)) },
    'crepine': { eclat: [-0.04, -0.18, -0.16], faire: () => g(tuyau([[0.15, -0.03, 0.03], [0.08, -0.1, 0.02], [0.02, -0.11, 0]], 0.007, 'clair'), a(cyl(0.03, 0.01, 'moyen'), 0.0, -0.115, 0)) },
  },

  // F121 — Refroidissement (radiateur dans la face avant, environ 0,35 m devant le moteur)
  'F121': {
    'radiateur': { eclat: [0, 0, 0.3], faire: () => g(
      a(boite(0.52, 0.32, 0.03, 'clair', 0.002), 0, 0.12, 0.36),
      Array.from({ length: 13 }, (_, i) => a(boite(0.003, 0.32, 0.031, 'moyen', 0.001), -0.24 + i * 0.04, 0.12, 0.36)),
      [-1, 1].map(s => a(boite(0.04, 0.35, 0.045, 'fonce', 0.008), s * 0.28, 0.12, 0.36))) },
    'motoventilateur': { eclat: [0, 0, 0.14], faire: () => {
      const virole = tour([[0.13, -0.02], [0.135, -0.02], [0.135, 0.02], [0.13, 0.02]], 'fonce', 'z', 48);
      const pales = Array.from({ length: 5 }, (_, i) => { const p = boite(0.03, 0.1, 0.005, 'clair', 0.002); p.position.set(Math.cos(i * 1.2566) * 0.07, Math.sin(i * 1.2566) * 0.07, 0); p.rotation.z = i * 1.2566 - Math.PI / 2; p.rotation.y = 0.35; return p; });
      return a(g(virole, cyl(0.035, 0.05, 'moyen', 'z'), pales), 0.06, 0.12, 0.31);
    } },
    'vase-expansion': { eclat: [0.1, 0.18, 0], faire: () => g(a(tour([[0.001, -0.07], [0.06, -0.07], [0.07, -0.02], [0.07, 0.04], [0.05, 0.07], [0.001, 0.07]], BEIGE, 'y', 36), 0.3, 0.36, -0.05), a(cyl(0.007, 0.05, 'gomme', 'y', 12), 0.3, 0.28, -0.05)) },
    'bouchon-vase': { eclat: [0.1, 0.32, 0], faire: () => a(tour([[0, 0], [0.024, 0], [0.024, 0.016], [0.015, 0.022], [0, 0.022]], 'fonce'), 0.3, 0.43, -0.05) },
    'boitier-thermostat': { eclat: [-0.18, 0.04, 0], faire: () => g(a(boite(0.05, 0.06, 0.07, 'clair', 0.008), -0.23, 0.27, 0.0), a(cyl(0.015, 0.05, 'clair', 'x'), -0.27, 0.27, 0.02)) },
    'thermostat': { eclat: [-0.28, 0.04, 0], faire: () => g(a(cyl(0.026, 0.003, 'moyen', 'x'), -0.2, 0.27, 0.0), a(ressort(0.01, 0.03, 5, 0.0016, 'x'), -0.215, 0.27, 0.0)) },
    'durites': { eclat: [0, 0.05, 0.16], faire: () => g(
      tuyau([[-0.27, 0.27, 0.02], [-0.3, 0.25, 0.18], [-0.26, 0.24, 0.32], [-0.26, 0.24, 0.345]], 0.014, 'gomme'),
      tuyau([[0.26, 0.0, 0.345], [0.24, -0.02, 0.2], [0.18, 0.05, -0.05], [X_DISTRI - 0.06, 0.09, -0.07]], 0.014, 'gomme')) },
  },

  // F129 — Alimentation en air (boîtier de filtre posé sur le moteur)
  'F129': {
    'boite-air': { eclat: [0, 0.2, 0], faire: () => g(a(boite(0.32, 0.07, 0.24, 'fonce', 0.015), 0, 0.44, 0.02), a(cyl(0.035, 0.08, 'fonce', 'z'), 0.1, 0.44, 0.17)) },
    'element-filtrant': { eclat: [0, 0.32, 0], faire: () => g(a(cadre(0.28, 0.2, 0.012, 0.025, 'moyen'), 0, 0.485, 0.02), Array.from({ length: 16 }, (_, i) => a(boite(0.004, 0.022, 0.18, 'clair', 0.001), -0.12 + i * 0.016, 0.485, 0.02))) },
    'couvercle-boite': { eclat: [0, 0.44, 0], faire: () => a(boite(0.32, 0.04, 0.24, 'fonce', 0.015), 0, 0.515, 0.02) },
    'manchon-air': { eclat: [0.06, 0.1, 0.1], faire: () => tuyau([[-0.14, 0.42, 0.1], [-0.2, 0.36, 0.17], [-0.2, 0.22, 0.22], [-0.17, 0.17, 0.22]], 0.026, 'gomme') },
    'boitier-papillon': { eclat: [-0.12, 0, 0.12], faire: () => g(a(cyl(0.03, 0.05, 'clair', 'x', 28), -0.15, 0.17, 0.22), a(boite(0.04, 0.05, 0.04, 'fonce', 0.006), -0.13, 0.12, 0.24)) },
    'collecteur-admission': { eclat: [0, 0.04, 0.2], faire: () => g(
      a(boite(0.32, 0.06, 0.06, 'fonce', 0.015), 0, 0.15, 0.22),
      CYL.map(x => tuyau([[x, 0.17, 0.2], [x, 0.25, 0.17], [x, 0.27, 0.12]], 0.018, 'fonce', 20))) },
    'capteur-pression': { eclat: [0.06, 0.12, 0.16], faire: () => g(a(boite(0.03, 0.02, 0.025, 'fonce', 0.004), 0.12, 0.19, 0.24), a(cyl(0.005, 0.02, 'moyen', 'y', 8), 0.12, 0.175, 0.24)) },
  },

  // F130 — Injection et allumage (injection multipoint, une bobine pour les 4 bougies)
  'F130': {
    'injecteurs': { eclat: [0, 0.14, 0.14], faire: () => g(CYL.map(x => { const i = g(cyl(0.008, 0.06, 'clair', 'y', 16), a(cyl(0.012, 0.015, 'fonce', 'y', 16), 0, 0.03, 0)); i.position.set(x, 0.27, 0.15); i.rotation.x = -0.6; return i; })) },
    'rampe': { eclat: [0, 0.26, 0.18], faire: () => g(a(cyl(0.01, 0.38, 'clair', 'x', 16), 0, 0.3, 0.17), a(cyl(0.006, 0.05, 'gomme', 'z', 10), 0.19, 0.3, 0.19)) },
    'bougies': { eclat: [0, 0.22, -0.06], faire: () => g(CYL.map(x => g(a(cyl(0.004, 0.05, 'moyen', 'y', 12), x, 0.33, 0.0), a(cyl(0.008, 0.012, 'clair', 'y', 6), x, 0.36, 0.0)))) },
    'fils-bougies': { eclat: [0, 0.34, -0.08], faire: () => g(CYL.map((x, i) => tuyau([[x, 0.37, 0.0], [x, 0.41, -0.02], [(x - 0.25) / 2, 0.42, -0.05 + i * 0.01], [-0.24, 0.34, 0.03]], 0.004, 'fonce', 30))) },
    'bobine': { eclat: [-0.2, 0.14, 0], faire: () => g(a(boite(0.06, 0.07, 0.08, 'fonce', 0.008), -0.25, 0.33, 0.03), a(cyl(0.008, 0.02, 'moyen', 'y', 8), -0.25, 0.375, 0.03)) },
    'sonde-lambda-amont': { eclat: [0, 0.1, -0.2], faire: () => g(a(cyl(0.008, 0.04, 'moyen', 'y', 12), 0.0, 0.17, -0.2), a(cyl(0.003, 0.08, 'fonce', 'z', 8), 0.0, 0.2, -0.16)) },
    'calculateur': { eclat: [-0.3, 0.1, 0], faire: () => a(boite(0.06, 0.15, 0.12, 'clair', 0.006), -0.5, 0.25, 0.05) },
  },

  // F903 — Accessoires, alternateur et démarreur
  'F903': {
    'courroie-accessoires': { eclat: [0.26, 0, 0], faire: () => courroie(CERCLES_ACC, X_ACC + 0.006, 0.018) },
    'alternateur': { eclat: [0.12, 0.1, 0.08], faire: () => g(
      a(cyl(0.055, 0.11, 'clair', 'x', 36), 0.17, 0.2, 0.1),
      Array.from({ length: 10 }, (_, i) => a(boite(0.1, 0.004, 0.01, 'moyen', 0.001), 0.17, 0.2 + Math.sin(i * 0.628) * 0.056, 0.1 + Math.cos(i * 0.628) * 0.056)),
      a(poulie(0.028, 0.02, 'clair', 4), X_ACC, 0.2, 0.1)) },
    'compresseur-clim': { eclat: [0.12, -0.1, 0.1], faire: () => g(a(cyl(0.055, 0.13, 'moyen', 'x', 36), 0.17, -0.09, 0.1), a(poulie(0.045, 0.022, 'clair', 4), X_ACC, -0.09, 0.1)) },
    'poulie-vilo': { doublon: true, eclat: [0.18, -0.03, 0], faire: () => PIECES['F109']['poulie-vilo'].faire() },
    'demarreur': { eclat: [-0.2, -0.04, -0.06], faire: () => g(a(cyl(0.04, 0.15, 'fonce', 'x'), -0.32, 0.02, -0.12), a(cyl(0.022, 0.08, 'clair', 'x'), -0.32, 0.08, -0.12), a(engrenage(0.016, 10, 0.018, 'moyen', 0.004), -0.41, 0.02, -0.12)) },
  },

  // F253 — Échappement (longueurs raccourcies, comme sur un catalogue ; la ligne part vers l'arrière, -Z)
  'F253': {
    'collecteur': { eclat: [0, 0, -0.16], faire: () => g(
      CYL.map(x => tuyau([[x, 0.27, -0.105], [x, 0.25, -0.15], [x * 0.5, 0.17, -0.19]], 0.016, 'clair', 20)),
      a(cyl(0.03, 0.06, 'clair', 'y'), 0, 0.14, -0.2)) },
    'joint-collecteur': { eclat: [0, 0, -0.06], faire: () => a(boite(0.38, 0.05, 0.002, 'fonce', 0.001), 0, 0.27, -0.106) },
    'ecran-thermique': { eclat: [0, 0.12, -0.2], faire: () => a(boite(0.34, 0.12, 0.01, 'moyen', 0.004), 0, 0.22, -0.23) },
    'precatalyseur': { eclat: [0, -0.06, -0.24], faire: () => a(cyl(0.05, 0.16, 'clair', 'y', 36), 0, 0.02, -0.2) },
    'sonde-lambda-aval': { eclat: [0.1, -0.1, -0.28], faire: () => a(cyl(0.008, 0.04, 'moyen', 'x', 12), 0.06, -0.08, -0.2) },
    'tube-intermediaire': { eclat: [0, -0.16, -0.1], faire: () => tuyau([[0, -0.07, -0.2], [0, -0.14, -0.3], [0.02, -0.16, -0.6], [0.05, -0.16, -0.95]], 0.022, 'clair') },
    'silencieux': { eclat: [0, -0.08, -0.16], faire: () => { const s = cyl(0.09, 0.32, 'clair', 'z', 40); s.scale.x = 1.5; return g(a(g(s), 0.05, -0.16, -1.12), a(cyl(0.02, 0.12, 'clair', 'z'), 0.12, -0.17, -1.32)); } },
    'supports-echappement': { eclat: [0, 0.12, 0], faire: () => g([-0.6, -1.0, -1.26].map(z => g(a(tore(0.02, 0.007, 'gomme', 'z'), 0.03, -0.12, z), a(cyl(0.004, 0.05, 'moyen', 'y', 8), 0.03, -0.09, z)))) },
  },

  // F301 — Embrayage et boîte 5 vitesses C514 (axe X le long de l'arbre, moteur vers +X)
  'F301': {
    'volant-moteur': { eclat: [0.3, 0, 0], faire: () => g(a(versPlanX(engrenage(0.13, 60, 0.018, 'moyen', 0.005)), 0.11, 0, 0), a(cyl(0.12, 0.03, 'clair', 'x', 48), 0.13, 0, 0)) },
    'disque-embrayage': { eclat: [0.22, 0, 0], faire: () => g(a(cyl(0.095, 0.008, 'fonce', 'x', 48), 0.085, 0, 0), a(cyl(0.03, 0.026, 'moyen', 'x', 24), 0.085, 0, 0)) },
    'mecanisme-embrayage': { eclat: [0.14, 0, 0], faire: () => a(tour([[0.035, -0.018], [0.11, -0.018], [0.11, 0.012], [0.09, 0.018], [0.04, 0.026], [0.035, 0.026]], 'clair', 'x', 48), 0.06, 0, 0) },
    'butee-embrayage': { eclat: [0.05, 0, 0], faire: () => a(tour([[0.018, -0.012], [0.03, -0.012], [0.03, 0.012], [0.018, 0.012]], 'moyen', 'x', 32), 0.025, 0, 0) },
    'boite-vitesses': { eclat: [0, 0, 0], faire: () => g(
      a(tour([[0.14, 0], [0.14, 0.01], [0.1, 0.11], [0.08, 0.12]], 'clair', 'x', 48), 0, 0, 0),
      a(boite(0.24, 0.2, 0.2, 'clair', 0.03), -0.24, -0.01, 0),
      a(cyl(0.085, 0.1, 'clair', 'x', 32), -0.18, -0.09, 0.08)) },
    'bouchons-boite': { eclat: [0, -0.1, 0.18], faire: () => g(a(vis(0.009, 0.018, 'z'), -0.22, -0.1, 0.105), a(vis(0.009, 0.018, 'z'), -0.3, 0.03, 0.105)) },
    'cables-commande': { eclat: [-0.06, 0.2, 0.06], faire: () => g(tuyau([[-0.3, 0.1, 0.04], [-0.42, 0.16, 0.16], [-0.6, 0.15, 0.3]], 0.006, 'fonce'), tuyau([[-0.28, 0.1, -0.02], [-0.42, 0.13, 0.12], [-0.6, 0.12, 0.28]], 0.006, 'fonce')) },
    'cable-embrayage': { eclat: [0.06, 0.24, 0.1], faire: () => tuyau([[0.0, 0.12, 0.09], [-0.1, 0.24, 0.2], [-0.3, 0.3, 0.36]], 0.004, 'fonce') },
  },

  // F407 — Train avant pseudo McPherson (X vers l'avant, Z vers l'extérieur du côté dessiné ; roue en Z = 0)
  'F407': {
    'pivot': { cotes: true, ecart: 0.7, eclat: [0, 0, 0], faire: () => g(a(boite(0.06, 0.2, 0.05, 'clair', 0.01), 0, 0, -0.05), a(cyl(0.022, 0.07, 'moyen', 'z'), 0, 0, 0), a(boite(0.1, 0.025, 0.025, 'clair', 0.005), -0.07, -0.02, -0.06)) },
    'roulement-av': { cotes: true, ecart: 0.7, eclat: [0, 0, 0.24], faire: () => g(a(tour([[0.026, -0.018], [0.042, -0.018], [0.042, 0.018], [0.026, 0.018]], 'moyen', 'z', 32), 0, 0, 0.03), a(cyl(0.065, 0.016, 'clair', 'z', 36), 0, 0, 0.06),
      Array.from({ length: 4 }, (_, i) => a(cyl(0.005, 0.035, 'moyen', 'z', 10), Math.cos(i * 1.5708 + 0.785) * 0.049, Math.sin(i * 1.5708 + 0.785) * 0.049, 0.08))) },
    'triangle': { cotes: true, ecart: 0.7, eclat: [0, -0.18, -0.05], faire: () => a(plat([[-0.04, -0.38], [0.18, -0.38], [0.02, -0.05], [-0.03, -0.05]], 0.018), 0, -0.12, 0) },
    'rotule-triangle': { cotes: true, ecart: 0.7, eclat: [0, -0.1, 0.1], faire: () => g(a(sphere(0.02, 'moyen'), 0, -0.1, -0.05), a(cyl(0.009, 0.04, 'moyen'), 0, -0.075, -0.05)) },
    'silentblocs-triangle': { cotes: true, ecart: 0.7, eclat: [0, -0.24, -0.2], faire: () => g(a(cyl(0.022, 0.04, 'gomme', 'x'), -0.02, -0.12, -0.36), a(cyl(0.025, 0.035, 'gomme', 'y'), 0.16, -0.12, -0.36)) },
    'amortisseurs-av': { cotes: true, ecart: 0.7, eclat: [0, 0.3, -0.04], faire: () => { const m = amortisseur(0.38); m.position.set(0, 0.25, -0.1); m.rotation.x = -0.12; return g(m); } },
    'ressorts-av': { cotes: true, ecart: 0.7, eclat: [0, 0.48, -0.04], faire: () => { const r = ressort(0.065, 0.2, 6, 0.006); r.position.set(0, 0.34, -0.11); r.rotation.x = -0.12; return g(r); } },
    'coupelles': { cotes: true, ecart: 0.7, eclat: [0, 0.62, -0.04], faire: () => g(a(tour([[0.02, 0], [0.07, 0], [0.07, 0.02], [0.03, 0.035], [0.02, 0.035]], 'gomme'), 0, 0.45, -0.13), a(cyl(0.03, 0.006, 'moyen'), 0, 0.49, -0.13)) },
    'barre-stab': { eclat: [0.16, -0.1, 0], faire: () => tuyau([[0.02, -0.06, 0.6], [0.1, -0.08, 0.52], [0.14, -0.08, 0.3], [0.14, -0.08, -0.3], [0.1, -0.08, -0.52], [0.02, -0.06, -0.6]], 0.01, 'moyen') },
    'biellettes-stab': { cotes: true, ecart: 0.7, eclat: [0.2, 0.06, 0], faire: () => g(a(cyl(0.006, 0.14, 'moyen'), 0.02, 0.0, -0.1), a(sphere(0.011, 'fonce'), 0.02, 0.07, -0.1), a(sphere(0.011, 'fonce'), 0.02, -0.07, -0.1)) },
  },

  // F409 — Transmissions (cardans), de la boîte (X = 0) vers les roues ; le droit est plus long
  'F409': {
    'cardan-g': { eclat: [-0.14, 0, 0.14], faire: () => g(a(sphere(0.04), -0.1, 0, 0), a(cyl(0.011, 0.36, 'moyen', 'x'), -0.3, 0, 0), a(sphere(0.045), -0.5, 0, 0), a(cyl(0.01, 0.06, 'moyen', 'x', 16), -0.56, 0, 0)) },
    'cardan-d': { eclat: [0.14, 0, 0.14], faire: () => g(a(sphere(0.04), 0.1, 0, 0), a(cyl(0.011, 0.46, 'moyen', 'x'), 0.35, 0, 0), a(sphere(0.045), 0.6, 0, 0), a(cyl(0.01, 0.06, 'moyen', 'x', 16), 0.66, 0, 0)) },
    'soufflets': { eclat: [0, 0.14, 0], faire: () => g([a(soufflet(0.04, 0.018, 0.09, 6, 'x'), -0.16, 0, 0), a(soufflet(0.044, 0.02, 0.1, 6, 'x'), -0.44, 0, 0), a(soufflet(0.04, 0.018, 0.09, 6, 'x'), 0.16, 0, 0), a(soufflet(0.044, 0.02, 0.1, 6, 'x'), 0.54, 0, 0)]) },
    'ecrous-moyeu': { eclat: [0, 0, -0.12], faire: () => g(a(cyl(0.018, 0.018, 'moyen', 'x', 6), -0.6, 0, 0), a(cyl(0.018, 0.018, 'moyen', 'x', 6), 0.7, 0, 0)) },
  },

  // F419 — Direction à assistance électrique (Dualdrive : moteur électrique sur la colonne, bouton City)
  'F419': {
    'cremaillere': { eclat: [0, -0.1, 0], faire: () => g(cyl(0.02, 0.6, 'clair', 'x'), a(boite(0.07, 0.07, 0.07, 'clair', 0.01), -0.12, 0.02, 0)) },
    'soufflets-cremaillere': { eclat: [0, -0.18, 0.06], faire: () => g(a(soufflet(0.028, 0.014, 0.09, 6, 'x'), 0.34, 0, 0), a(soufflet(0.028, 0.014, 0.09, 6, 'x'), -0.34, 0, 0)) },
    'biellettes-direction': { eclat: [0, 0, 0.12], faire: () => g(a(cyl(0.009, 0.2, 'moyen', 'x'), 0.48, 0, 0), a(cyl(0.009, 0.2, 'moyen', 'x'), -0.48, 0, 0)) },
    'rotules-direction': { eclat: [0, 0, 0.24], faire: () => g([-1, 1].flatMap(s => [a(sphere(0.018, 'fonce'), s * 0.6, 0, 0), a(cyl(0.007, 0.045, 'moyen'), s * 0.6, 0.03, 0)])) },
    'colonne': { eclat: [0, 0.08, -0.08], faire: () => tuyau([[-0.12, 0.05, -0.03], [-0.18, 0.25, -0.2], [-0.3, 0.55, -0.48]], 0.014, 'moyen') },
    'moteur-assistance': { eclat: [-0.14, 0.12, -0.12], faire: () => g(a(cyl(0.04, 0.1, 'fonce', 'x', 28), -0.3, 0.45, -0.38), a(boite(0.07, 0.06, 0.06, 'clair', 0.008), -0.24, 0.47, -0.4)) },
    'volant': { eclat: [0, 0.28, -0.18], faire: () => {
      const v = g(tore(0.18, 0.014, 'fonce', 'y'), cyl(0.06, 0.04, 'fonce'), [0, 2.1, 4.2].map(t => { const b = boite(0.14, 0.012, 0.03, 'fonce', 0.004); b.position.set(Math.cos(t) * 0.09, 0, Math.sin(t) * 0.09); b.rotation.y = -t; return b; }));
      v.position.set(-0.33, 0.6, -0.53); v.rotation.x = -0.75; return g(v);
    } },
  },

  // F501 — Train arrière à essieu de torsion (X vers l'avant, Z vers l'extérieur ; roue en Z = 0)
  'F501': {
    // Poutre centrée entre les deux roues, bras longitudinaux soudés à chaque bout (articulés à l'avant, X = 0,4).
    'essieu': { eclat: [0, -0.12, 0], faire: () => g(
      a(boite(0.08, 0.07, 1.2, 'clair', 0.015), 0.12, 0, 0),
      [0.62, -0.62].map(z => a(plat([[0.4, -0.03], [0.4, 0.03], [0, 0.04], [-0.04, 0], [0, -0.04]], 0.04), 0, 0, z))) },
    'silentblocs-essieu': { cotes: true, ecart: 0.68, eclat: [0.14, 0, -0.06], faire: () => a(cyl(0.03, 0.05, 'gomme', 'z'), 0.4, 0, -0.04) },
    'moyeu-ar': { cotes: true, ecart: 0.68, eclat: [0, 0, 0.22], faire: () => g(a(cyl(0.06, 0.04, 'clair', 'z', 36), 0, 0, 0.02), Array.from({ length: 4 }, (_, i) => a(cyl(0.005, 0.035, 'moyen', 'z', 10), Math.cos(i * 1.5708 + 0.785) * 0.049, Math.sin(i * 1.5708 + 0.785) * 0.049, 0.05))) },
    'ressorts-ar': { cotes: true, ecart: 0.68, eclat: [0, 0.32, 0], faire: () => a(ressort(0.06, 0.22, 6, 0.0055), 0.12, 0.15, -0.1) },
    'amortisseurs-ar': { cotes: true, ecart: 0.68, eclat: [-0.05, 0.4, 0], faire: () => a(amortisseur(0.32), -0.08, 0.15, -0.06) },
    'butees-ar': { cotes: true, ecart: 0.68, eclat: [0, 0.52, 0], faire: () => a(tour([[0.001, 0], [0.026, 0], [0.018, 0.045], [0.001, 0.045]], 'gomme'), 0.12, 0.28, -0.1) },
  },

  // F601 — Roues et pneus (axe des roues en Z)
  'F601': {
    'pneu-av': { eclat: [0, 0, 0], faire: () => a(pneu500(), -0.32, 0, 0) },
    'pneu-ar': { eclat: [0, 0, 0], faire: () => a(pneu500(), 0.32, 0, 0) },
    'jante': { eclat: [0, 0, 0.32], faire: () => g(a(tour([[0.19, -0.08], [0.175, -0.06], [0.175, 0.06], [0.19, 0.08]], 'clair', 'z', 48), -0.32, 0, 0), a(cyl(0.175, 0.008, 'clair', 'z', 48), -0.32, 0, 0.03),
      Array.from({ length: 4 }, (_, i) => a(cyl(0.011, 0.01, 'fonce', 'z', 12), -0.32 + Math.cos(i * 1.5708 + 0.785) * 0.049, Math.sin(i * 1.5708 + 0.785) * 0.049, 0.036))) },
    'valve': { eclat: [0, -0.12, 0.42], faire: () => a(cyl(0.005, 0.035, 'gomme', 'z', 10), -0.32, -0.18, 0.05) },
    'vis-roue': { eclat: [0, 0, 0.55], faire: () => g(Array.from({ length: 4 }, (_, i) => a(vis(0.006, 0.028, 'z'), -0.32 + Math.cos(i * 1.5708 + 0.785) * 0.049, Math.sin(i * 1.5708 + 0.785) * 0.049, 0.06))) },
    'kit-anticrevaison': { eclat: [0, -0.2, 0], faire: () => g(a(boite(0.16, 0.08, 0.12, 'fonce', 0.01), 0, -0.45, 0), a(cyl(0.035, 0.12, 'clair'), 0.12, -0.45, 0)) },
  },

  // F615 — Freins : disques à l'avant, tambours à l'arrière (X vers l'avant, roues AV en X = 0,5, AR en X = -0,5)
  'F615': {
    'disque-av': { cotes: true, ecart: 0.66, eclat: [0, 0, 0.18], faire: () => g(a(cyl(0.128, 0.02, 'moyen', 'z', 48), 0.5, 0, 0), a(cyl(0.065, 0.035, 'clair', 'z', 36), 0.5, 0, 0.02)) },
    'plaquettes-av': { cotes: true, ecart: 0.66, eclat: [0, 0.18, 0.26], faire: () => g(a(boite(0.07, 0.04, 0.011, 'fonce', 0.004), 0.5, 0.1, 0.018), a(boite(0.07, 0.04, 0.011, 'fonce', 0.004), 0.5, 0.1, -0.018)) },
    'etriers-av': { cotes: true, ecart: 0.66, eclat: [0, 0.3, 0.06], faire: () => g(a(boite(0.11, 0.06, 0.08, 'clair', 0.012), 0.5, 0.11, 0), a(cyl(0.02, 0.028, 'moyen', 'z'), 0.5, 0.11, -0.045)) },
    'tambours-ar': { cotes: true, ecart: 0.66, eclat: [0, 0, 0.22], faire: () => g(a(tour([[0.04, -0.03], [0.11, -0.03], [0.11, 0.025], [0.06, 0.035], [0.04, 0.035]], 'moyen', 'z', 48), -0.5, 0, 0)) },
    'machoires-ar': { cotes: true, ecart: 0.66, eclat: [0, 0.16, 0.12], faire: () => g([-1, 1].map(s => a(tore(0.095, 0.012, 'fonce', 'z', Math.PI * 0.8), -0.5, s * 0.004, -0.02)).map((t, i) => { t.rotation.z = i ? Math.PI * 1.1 : Math.PI * 0.1; return t; }), a(cyl(0.012, 0.06, 'clair', 'x', 16), -0.5, 0.085, -0.02)) },
    'cylindres-roue-ar': { cotes: true, ecart: 0.66, eclat: [0, 0.3, 0.08], faire: () => a(cyl(0.012, 0.05, 'clair', 'x', 16), -0.5, 0.09, -0.04) },
    'flexibles-frein': { cotes: true, ecart: 0.66, eclat: [0, 0.14, -0.1], faire: () => g(tuyau([[0.5, 0.14, -0.03], [0.46, 0.27, -0.14], [0.42, 0.3, -0.22]], 0.005, 'gomme', 24), tuyau([[-0.5, 0.11, -0.05], [-0.46, 0.22, -0.14], [-0.42, 0.24, -0.22]], 0.005, 'gomme', 24)) },
    // Maître-cylindre et servofrein côté conducteur (Z positif = gauche sur les planches), bloc ABS à droite.
    'maitre-cylindre': { eclat: [0.1, 0.14, 0], faire: () => g(a(cyl(0.022, 0.14, 'clair', 'x'), 0.72, 0.32, 0.25), a(boite(0.07, 0.05, 0.06, BLANC_BOCAL, 0.01), 0.72, 0.37, 0.25), a(cyl(0.018, 0.014, JAUNE), 0.72, 0.405, 0.25)) },
    'servofrein': { eclat: [0.22, 0.04, 0], faire: () => a(cyl(0.1, 0.12, 'fonce', 'x', 40), 0.86, 0.32, 0.25) },
    'abs': { eclat: [0.14, 0.2, -0.14], faire: () => g(a(boite(0.08, 0.07, 0.07, 'clair', 0.008), 0.6, 0.28, -0.15), a(boite(0.08, 0.03, 0.07, 'fonce', 0.006), 0.6, 0.33, -0.15)) },
    'cables-frein-main': { eclat: [0, -0.16, 0], faire: () => g([-1, 1].map(s => tuyau([[-0.5, 0, s * 0.6], [-0.3, -0.05, s * 0.38], [0, -0.05, s * 0.06], [0.15, 0, 0]], 0.004, 'moyen', 40))) },
  },

  // F800 — Carrosserie extérieure (échelle 0,4 ; X vers l'avant, Z vers la gauche)
  'F800': {
    'caisse': { eclat: [0, 0, 0], faire: () => g(a(boite(1.0, 0.36, 0.62, 'clair', 0.06), -0.05, 0.3, 0), a(boite(0.62, 0.2, 0.56, 'fonce', 0.06), -0.12, 0.56, 0)) },
    'capot': { eclat: [0.14, 0.24, 0], faire: () => a(boite(0.3, 0.015, 0.58, 'clair', 0.008), 0.42, 0.46, 0) },
    'bouclier-av': { eclat: [0.36, -0.04, 0], faire: () => a(boite(0.08, 0.18, 0.64, 'clair', 0.04), 0.66, 0.2, 0) },
    'bouclier-ar': { eclat: [-0.36, -0.04, 0], faire: () => a(boite(0.08, 0.18, 0.64, 'clair', 0.04), -0.7, 0.2, 0) },
    'porte-g': { eclat: [0, 0, 0.3], faire: () => a(panneau(-0.25, 0.25, 0.12, 0.62, [-0.21, 0.17, 0.42, 0.6]), 0, 0, 0.32) },
    'porte-d': { eclat: [0, 0, -0.3], faire: () => a(panneau(-0.25, 0.25, 0.12, 0.62, [-0.21, 0.17, 0.42, 0.6]), 0, 0, -0.32) },
    'hayon': { eclat: [-0.32, 0.1, 0], faire: () => a(versPlanX(panneau(-0.25, 0.25, 0.22, 0.64, [-0.21, 0.21, 0.42, 0.6])), -0.68, 0, 0) },
    'ailes-av': { eclat: [0.1, 0, 0.18], faire: () => g([-1, 1].map(s => a(boite(0.34, 0.2, 0.02, 'clair', 0.006), 0.44, 0.32, s * 0.31))) },
    'retroviseurs': { eclat: [0, 0.08, 0], faire: () => g([-1, 1].map(s => a(boite(0.04, 0.05, 0.06, 'fonce', 0.01), 0.22, 0.48, s * 0.36))) },
    'essuie-glaces': { eclat: [0.12, 0.28, 0], faire: () => g([-1, 1].map(s => { const b = boite(0.012, 0.008, 0.2, 'fonce', 0.003); b.position.set(0.28, 0.48, s * 0.1); b.rotation.y = s * 0.3; return b; }), a(boite(0.012, 0.008, 0.16, 'fonce', 0.003), -0.68, 0.48, 0)) },
    'pare-brise': { eclat: [0.18, 0.2, 0], faire: () => { const p = boite(0.012, 0.22, 0.52, 'moyen', 0.004); p.position.set(0.22, 0.56, 0); p.rotation.z = 0.9; return g(p); } },
  },

  // F881 — Intérieur (même repère que la carrosserie)
  'F881': {
    'planche-de-bord': { eclat: [0.22, 0.08, 0], faire: () => g(a(boite(0.12, 0.12, 0.56, 'fonce', 0.02), 0.3, 0.38, 0), a(boite(0.01, 0.05, 0.14, 'moyen', 0.003), 0.24, 0.42, 0.0)) },
    'combine': { eclat: [0.18, 0.22, 0.1], faire: () => a(cyl(0.05, 0.02, 'moyen', 'x', 32), 0.25, 0.44, 0.15) },
    'siege-conducteur': { eclat: [0.1, 0.2, 0.18], faire: () => a(siege(), 0.05, 0.22, 0.15) },
    'siege-passager': { eclat: [0.1, 0.2, -0.18], faire: () => a(siege(), 0.05, 0.22, -0.15) },
    'banquette': { eclat: [-0.24, 0.2, 0], faire: () => g(a(boite(0.17, 0.06, 0.5, 'fonce', 0.02), -0.32, 0.2, 0), a(boite(0.05, 0.2, 0.5, 'fonce', 0.02), -0.42, 0.32, 0)) },
    'console': { eclat: [0, 0.3, 0], faire: () => a(boite(0.2, 0.08, 0.08, 'clair', 0.015), 0.14, 0.24, 0) },
    'ceintures': { eclat: [0, 0.14, 0], faire: () => g([-1, 1].map(s => a(boite(0.01, 0.3, 0.03, 'gomme', 0.003), -0.05, 0.36, s * 0.29))) },
  },

  // F915 — Batterie et câblage (batterie à l'avant gauche du compartiment moteur)
  'F915': {
    'batterie': { eclat: [0.1, 0.24, 0.1], faire: () => g(a(boite(0.09, 0.07, 0.07, 'fonce', 0.006), 0.5, 0.3, 0.2), a(cyl(0.007, 0.015, 'moyen'), 0.47, 0.34, 0.2), a(cyl(0.007, 0.015, 'moyen'), 0.53, 0.34, 0.2)) },
    'cables-batterie': { eclat: [0, 0.12, 0], faire: () => g(tuyau([[0.47, 0.35, 0.2], [0.42, 0.3, 0.12], [0.4, 0.2, 0.05]], 0.006, 'fonce', 24), tuyau([[0.53, 0.35, 0.2], [0.56, 0.28, 0.16], [0.58, 0.2, 0.12]], 0.006, 'fonce', 24)) },
    'boite-fusibles-moteur': { eclat: [0.12, 0.22, -0.1], faire: () => a(boite(0.07, 0.05, 0.1, 'clair', 0.008), 0.5, 0.3, 0.08) },
    'boite-fusibles-habitacle': { eclat: [0, 0.12, 0.16], faire: () => a(boite(0.06, 0.08, 0.02, 'clair', 0.004), 0.22, 0.32, 0.22) },
    'tresse-masse': { eclat: [0.12, -0.12, 0], faire: () => tuyau([[0.5, 0.14, -0.05], [0.53, 0.12, -0.03], [0.56, 0.12, 0.0]], 0.005, 'moyen', 16) },
  },

  // F941 — Éclairage (repère de la carrosserie)
  'F941': {
    'phares': { eclat: [0.22, 0.04, 0], faire: () => g([-1, 1].map(s => a(cyl(0.05, 0.03, 'clair', 'x', 32), 0.64, 0.36, s * 0.22))) },
    'feux-jour': { eclat: [0.3, -0.04, 0], faire: () => g([-1, 1].map(s => a(cyl(0.03, 0.02, 'moyen', 'x', 24), 0.7, 0.26, s * 0.2))) },
    'antibrouillards': { eclat: [0.36, -0.1, 0], faire: () => g([-1, 1].map(s => a(cyl(0.022, 0.02, 'clair', 'x', 24), 0.71, 0.13, s * 0.22))) },
    'repetiteurs': { eclat: [0.05, 0.14, 0], faire: () => g([-1, 1].map(s => a(boite(0.03, 0.012, 0.008, 'moyen', 0.003), 0.4, 0.38, s * 0.32))) },
    'feux-ar': { eclat: [-0.24, 0, 0], faire: () => g([-1, 1].map(s => a(boite(0.02, 0.12, 0.06, 'moyen', 0.008), -0.7, 0.38, s * 0.25))) },
    'troisieme-feu': { eclat: [-0.2, 0.1, 0], faire: () => a(boite(0.02, 0.015, 0.1, 'moyen', 0.004), -0.62, 0.66, 0) },
    'eclaireurs-plaque': { eclat: [-0.3, -0.05, 0], faire: () => g([-1, 1].map(s => a(boite(0.012, 0.01, 0.03, 'moyen', 0.003), -0.72, 0.3, s * 0.06))) },
  },
};

/** Pneu 185/55 R15 (axe Z), avec ses rainures. */
function pneu500() {
  const t = tore(0.225, 0.065, 'gomme', 'z');
  t.scale.z = 1.3;
  return g(t, [-0.04, 0, 0.04].map(z => a(tore(0.29, 0.003, 'fonce', 'z'), 0, 0, z)));
}

// ---------- Capot ouvert : ce qu'on voit en levant le capot (implantation a priori, à confirmer sur photo) ----------
// Même repère que le moteur, vu d'en haut et de face.
PIECES['Fcapot'] = {
  'boite-air': { doublon: true, eclat: [0, 0.2, 0], faire: () => g(PIECES['F129']['boite-air'].faire(), PIECES['F129']['couvercle-boite'].faire()) },
  'bouchon-huile': { doublon: true, eclat: [0, 0.18, 0], faire: () => PIECES['F115']['bouchon-huile'].faire() },
  'jauge': { doublon: true, eclat: [0, 0.3, 0.08], faire: () => PIECES['F115']['jauge'].faire() },
  'vase-expansion': { doublon: true, eclat: [0.1, 0.18, 0], faire: () => PIECES['F121']['vase-expansion'].faire() },
  'batterie': { eclat: [-0.2, 0.15, 0], faire: () => g(a(boite(0.24, 0.17, 0.17, 'fonce', 0.012), -0.48, 0.25, 0.12), a(cyl(0.012, 0.022, 'moyen'), -0.4, 0.345, 0.17), a(cyl(0.012, 0.022, 'moyen'), -0.56, 0.345, 0.17)) },
  'bocal-frein': { eclat: [-0.1, 0.25, -0.1], faire: () => g(a(boite(0.08, 0.06, 0.06, BLANC_BOCAL, 0.01), -0.4, 0.4, -0.25), a(cyl(0.022, 0.022, JAUNE, 'y', 20), -0.4, 0.44, -0.25)) },
  'lave-glace': { eclat: [0.15, 0.15, 0.1], faire: () => g(a(cyl(0.018, 0.07, 'clair'), 0.45, 0.3, 0.28), a(cyl(0.03, 0.025, 0x2f5fb8, 'y', 20), 0.45, 0.35, 0.28)) },
  'traverse-avant': { eclat: [0, -0.05, 0.22], faire: () => a(boite(1.2, 0.05, 0.08, 'fonce', 0.01), 0, 0.3, 0.42) },
};

// Angle de vue de chaque planche, et décalage du groupe dans la vue « Moteur complet ».
// filigrane : volumes [longueur, hauteur, largeur, x, y] dessinés en traits gris pour situer les pièces.
const FILIGRANE_FIRE = [[0.40, 0.25, 0.22, 0, 0.105], [0.41, 0.09, 0.21, 0, 0.28], [0.38, 0.05, 0.15, 0, 0.355], [0.38, 0.12, 0.2, 0, -0.08]];
const FILIGRANE_CAISSE = [[1.0, 0.36, 0.62, -0.05, 0.3], [0.62, 0.2, 0.56, -0.12, 0.56]];
const MISE_EN_PAGE = {
  'F103': { vue: [0.8, 0.55, 0.9], ensemble: [0, 0, 0], filigrane: null },
  'F115': { vue: [0.7, 0.35, 0.9], ensemble: [0, -0.18, 0], filigrane: FILIGRANE_FIRE },
  'F109': { vue: [0.5, 0.3, 1], ensemble: [0.3, 0, 0], filigrane: FILIGRANE_FIRE },
  'F121': { vue: [0.9, 0.5, 0.8], ensemble: [0, 0, 0.3], filigrane: FILIGRANE_FIRE },
  'F129': { vue: [0.4, 0.8, 0.9], ensemble: [0, 0.2, 0.12], filigrane: FILIGRANE_FIRE },
  'F130': { vue: [0.5, 0.8, 0.9], ensemble: [0, 0.32, 0.18], filigrane: FILIGRANE_FIRE },
  'F903': { vue: [0.6, 0.3, 1], ensemble: [0.5, 0, 0.1], filigrane: FILIGRANE_FIRE },
  'F253': { vue: [0.9, 0.5, -0.7], ensemble: [0, -0.2, -0.45], filigrane: FILIGRANE_FIRE },
  'Fcapot': { vue: [0, 1.3, 1], miroir: true, filigrane: FILIGRANE_FIRE },
  'F301': { vue: [0.55, 0.45, 1], filigrane: null },
  'F407': { vue: [0.75, 0.45, 1], filigrane: null },
  'F409': { vue: [0.15, 0.55, 1], filigrane: null },
  'F419': { vue: [0.5, 0.6, 1], filigrane: null },
  'F501': { vue: [-0.6, 0.45, 1], filigrane: null },
  'F601': { vue: [0.35, 0.35, 1], filigrane: null },
  'F615': { vue: [0.6, 0.55, 1], filigrane: null },
  'F800': { vue: [0.8, 0.45, 1], filigrane: null },
  'F881': { vue: [0.5, 1.1, 0.9], filigrane: FILIGRANE_CAISSE },
  'F915': { vue: [0.7, 0.8, 0.9], filigrane: FILIGRANE_CAISSE },
  'F941': { vue: [0.9, 0.4, 0.8], filigrane: FILIGRANE_CAISSE },
};

ajouterPlanches(PIECES, MISE_EN_PAGE);
