import { animate, stagger } from 'animejs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefereMouvementReduit(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Entrée GSAP spectaculaire avec perspective 3D et vague échelonnée au scroll.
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
        y: 44,
        scale: 0.94,
        rotateX: 10,
        transformPerspective: 1000,
        transformOrigin: 'center bottom',
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        duration: 0.78,
        stagger: {
          amount: 0.32,
          from: 'start',
        },
        ease: 'power4.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: racine,
          start: 'top 86%',
          once: true,
        },
      }
    );
  }, racine);
}

/**
 * Transition cinématique GSAP du Hero Slider avec volet de barres verticales,
 * mouvement Ken Burns léger (zoom / dézoom lent alterné) et entrée cinétique du texte.
 */
export function animerTransitionSlideGsap(
  conteneur: HTMLElement | null,
  indexSlide = 0,
  dureeMs = 6500
): (() => void) | undefined {
  if (!conteneur || prefereMouvementReduit()) return undefined;

  const elementsTexte = conteneur.querySelectorAll('[data-hero-anime]');
  const imageFond = conteneur.querySelector('[data-hero-image]');
  const barresVolet = conteneur.querySelectorAll('[data-hero-barre]');

  const tl = gsap.timeline();
  let animKenBurns: gsap.core.Tween | null = null;

  if (barresVolet.length > 0) {
    tl.fromTo(
      barresVolet,
      { scaleY: 1, transformOrigin: 'top center' },
      {
        scaleY: 0,
        duration: 0.62,
        stagger: { amount: 0.2, from: 'start' },
        ease: 'power4.inOut',
      },
      0
    );
  }

  if (imageFond) {
    const estZoomAvant = indexSlide % 2 === 0;
    const dureeSecondes = Math.max(6.5, dureeMs / 1000 + 1);

    animKenBurns = gsap.fromTo(
      imageFond,
      {
        scale: estZoomAvant ? 1.01 : 1.09,
        xPercent: estZoomAvant ? 0 : -1.2,
        opacity: 0.92,
      },
      {
        scale: estZoomAvant ? 1.09 : 1.01,
        xPercent: estZoomAvant ? -1.2 : 0,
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
      { opacity: 0, y: 28, skewY: 1.5 },
      {
        opacity: 1,
        y: 0,
        skewY: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      },
      0.16
    );
  }

  return () => {
    tl.kill();
    animKenBurns?.kill();
  };
}

/**
 * Attache une interaction GSAP 3D fluide (inclinaison magnétique, reflet lumineux,
 * élévation et balayage de la barre d'accentuation) sur une carte.
 */
export function attacherEffetCarte3DGsap(carte: HTMLElement | null): () => void {
  if (!carte || prefereMouvementReduit()) return () => {};

  const barreAccent = carte.querySelector<HTMLElement>('[data-carte-barre]');
  const reflet = carte.querySelector<HTMLElement>('[data-carte-reflet]');
  const image = carte.querySelector<HTMLElement>('img');

  gsap.set(carte, { transformPerspective: 900, transformStyle: 'preserve-3d' });

  const versRotX = gsap.quickTo(carte, 'rotateX', {
    duration: 0.35,
    ease: 'power3.out',
  });
  const versRotY = gsap.quickTo(carte, 'rotateY', {
    duration: 0.35,
    ease: 'power3.out',
  });
  const versY = gsap.quickTo(carte, 'y', {
    duration: 0.35,
    ease: 'power3.out',
  });

  const gererEntree = () => {
    versY(-7);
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
        scale: 1.07,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (reflet) {
      gsap.to(reflet, { opacity: 1, duration: 0.25, overwrite: 'auto' });
    }
  };

  const gererMouvement = (ev: MouseEvent) => {
    const rect = carte.getBoundingClientRect();
    const relX = (ev.clientX - rect.left) / rect.width;
    const relY = (ev.clientY - rect.top) / rect.height;

    const rotY = (relX - 0.5) * 9;
    const rotX = (0.5 - relY) * 8;

    versRotX(rotX);
    versRotY(rotY);

    if (reflet) {
      gsap.to(reflet, {
        xPercent: (relX - 0.5) * 45,
        yPercent: (relY - 0.5) * 45,
        duration: 0.25,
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
        duration: 0.32,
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
      gsap.to(reflet, { opacity: 0, duration: 0.3, overwrite: 'auto' });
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
    duration: 1150,
    ease: 'outExpo',
    onUpdate: () => {
      element.textContent = `${prefixe}${Math.round(etat.valeur)}${suffixe}`;
    },
  });
}

/**
 * Anime une vague échelonnée spectaculaire anime.js sur une grille filtrée.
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
    translateY: [34, 0],
    scale: [0.93, 1],
    duration: 540,
    delay: stagger(65, { from: 'first' }),
    ease: 'outExpo',
  });
}

/**
 * Anime la barre de progression d'une diapositive via anime.js (scaleX compositeur).
 */
export function animerBarreProgressionAnimeJs(
  barre: HTMLElement | null,
  dureeMs: number
) {
  if (!barre || prefereMouvementReduit()) return;
  return animate(barre, {
    scaleX: [0, 1],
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
    duration: 480,
    ease: 'outCubic',
    onUpdate: () => {
      element.textContent = formateur(obj.montant);
    },
  });
}
