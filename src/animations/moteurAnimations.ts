import { animate, stagger } from 'animejs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefereMouvementReduit(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Entrée éditoriale fluide GSAP au défilement (glide vertical mesuré, sans torsion 3D excessive).
 * Utilise uniquement les propriétés compositeur (opacity, transform).
 */
export function animerEntreeSectionGsap(
  racine: HTMLElement | null,
  selecteur: string
): gsap.Context | null {
  if (!racine || prefereMouvementReduit()) return null;

  return gsap.context(() => {
    const elements = racine.querySelectorAll(selecteur);
    if (!elements.length) return;

    gsap.fromTo(
      elements,
      {
        opacity: 0,
        y: 22,
        scale: 0.985,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.78,
        stagger: {
          amount: 0.24,
          from: 'start',
        },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: racine,
          start: 'top 88%',
          once: true,
        },
      }
    );
  }, racine);
}

/**
 * Transition cinématique GSAP du Hero Slider :
 * voile d'ouverture doux, mouvement Ken Burns lent et entrée typographique échelonnée.
 */
export function animerTransitionSlideGsap(
  conteneur: HTMLElement | null,
  indexSlide = 0,
  dureeMs = 12000
): (() => void) | undefined {
  if (!conteneur || prefereMouvementReduit()) return undefined;

  const elementsTexte = conteneur.querySelectorAll('[data-hero-anime]');
  const imageFond = conteneur.querySelector('[data-hero-image]');
  const voile = conteneur.querySelector('[data-hero-voile]');

  const tl = gsap.timeline();
  let animKenBurns: gsap.core.Tween | null = null;

  if (voile) {
    tl.fromTo(
      voile,
      { opacity: 0.55 },
      {
        opacity: 0,
        duration: 0.85,
        ease: 'power2.out',
      },
      0
    );
  }

  if (imageFond) {
    const estZoomAvant = indexSlide % 2 === 0;
    const dureeSecondes = Math.max(12, dureeMs / 1000 + 2);

    animKenBurns = gsap.fromTo(
      imageFond,
      {
        scale: estZoomAvant ? 1.01 : 1.055,
        xPercent: estZoomAvant ? 0 : -0.6,
        opacity: 0.88,
      },
      {
        scale: estZoomAvant ? 1.055 : 1.01,
        xPercent: estZoomAvant ? -0.6 : 0,
        opacity: 1,
        duration: dureeSecondes,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      }
    );
  }

  if (elementsTexte.length > 0) {
    tl.fromTo(
      elementsTexte,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
      0.08
    );
  }

  return () => {
    tl.kill();
    animKenBurns?.kill();
  };
}

/**
 * Effet de carte architectural sobre et fluide via GSAP :
 * micro-élévation mesurée, inclinaison subtile (<= 2.5°), reflet champagne et filet doré.
 */
export function attacherEffetCarte3DGsap(carte: HTMLElement | null): () => void {
  if (!carte || prefereMouvementReduit()) return () => {};

  const barreAccent = carte.querySelector<HTMLElement>('[data-carte-barre]');
  const reflet = carte.querySelector<HTMLElement>('[data-carte-reflet]');
  const image = carte.querySelector<HTMLElement>('img');

  gsap.set(carte, { transformPerspective: 1100, transformStyle: 'preserve-3d' });

  const versRotX = gsap.quickTo(carte, 'rotateX', {
    duration: 0.4,
    ease: 'power3.out',
  });
  const versRotY = gsap.quickTo(carte, 'rotateY', {
    duration: 0.4,
    ease: 'power3.out',
  });
  const versY = gsap.quickTo(carte, 'y', {
    duration: 0.36,
    ease: 'power3.out',
  });

  const gererEntree = () => {
    versY(-4);
    if (barreAccent) {
      gsap.to(barreAccent, {
        scaleX: 1,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (image) {
      gsap.to(image, {
        scale: 1.045,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (reflet) {
      gsap.to(reflet, { opacity: 0.75, duration: 0.3, overwrite: 'auto' });
    }
  };

  const gererMouvement = (ev: MouseEvent) => {
    const rect = carte.getBoundingClientRect();
    const relX = (ev.clientX - rect.left) / rect.width;
    const relY = (ev.clientY - rect.top) / rect.height;

    const rotY = (relX - 0.5) * 2.6;
    const rotX = (0.5 - relY) * 2.2;

    versRotX(rotX);
    versRotY(rotY);

    if (reflet) {
      gsap.to(reflet, {
        xPercent: (relX - 0.5) * 32,
        yPercent: (relY - 0.5) * 32,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const gererSortie = () => {
    versRotX(0);
    versRotY(0);
    versY(0);
    if (barreAccent) {
      gsap.to(barreAccent, {
        scaleX: 0,
        duration: 0.34,
        ease: 'power2.inOut',
        overwrite: 'auto',
      });
    }
    if (image) {
      gsap.to(image, {
        scale: 1,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (reflet) {
      gsap.to(reflet, { opacity: 0, duration: 0.32, overwrite: 'auto' });
    }
  };

  carte.addEventListener('mouseenter', gererEntree);
  carte.addEventListener('mousemove', gererMouvement);
  carte.addEventListener('mouseleave', gererSortie);

  return () => {
    carte.removeEventListener('mouseenter', gererEntree);
    carte.removeEventListener('mousemove', gererMouvement);
    carte.removeEventListener('mouseleave', gererSortie);
  };
}

/**
 * Anime un compteur numérique de précision via anime.js (tabular-nums).
 */
export function animerCompteurAnimeJs(
  element: HTMLElement | null,
  valeurCible: number,
  prefixe = '',
  suffixe = ''
) {
  if (!element) return;
  if (prefereMouvementReduit()) {
    element.textContent = `${prefixe}${valeurCible}${suffixe}`;
    return;
  }

  const etat = { valeur: 0 };
  return animate(etat, {
    valeur: valeurCible,
    duration: 1250,
    ease: 'outQuart',
    onUpdate: () => {
      element.textContent = `${prefixe}${Math.round(etat.valeur)}${suffixe}`;
    },
  });
}

/**
 * Anime une vague échelonnée sobre via anime.js sur une grille filtrée.
 */
export function animerVagueCartesAnimeJs(
  conteneur: HTMLElement | null,
  selecteur: string
) {
  if (!conteneur || prefereMouvementReduit()) return;
  const cartes = conteneur.querySelectorAll(selecteur);
  if (!cartes.length) return;

  return animate(cartes, {
    opacity: [0, 1],
    translateY: [18, 0],
    scale: [0.98, 1],
    duration: 500,
    delay: stagger(55, { from: 'first' }),
    ease: 'outCubic',
  });
}

/**
 * Anime la barre de progression d'une diapositive via anime.js (scaleX compositeur).
 */
export function animerBarreProgressionAnimeJs(
  barre: HTMLElement | null,
  dureeMs: number,
  depart = 0
) {
  if (!barre || prefereMouvementReduit()) return;
  return animate(barre, {
    scaleX: [depart, 1],
    duration: dureeMs,
    ease: 'linear',
  });
}

/**
 * Anime un montant financier dans le simulateur de devis via anime.js.
 */
export function animerMontantEstimeAnimeJs(
  element: HTMLElement | null,
  de: number,
  vers: number,
  formateur: (n: number) => string
) {
  if (!element) return;
  if (prefereMouvementReduit()) {
    element.textContent = formateur(vers);
    return;
  }
  const obj = { montant: de };
  return animate(obj, {
    montant: vers,
    duration: 460,
    ease: 'outCubic',
    onUpdate: () => {
      element.textContent = formateur(obj.montant);
    },
  });
}
