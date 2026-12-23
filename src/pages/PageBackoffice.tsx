import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Bell,
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { prefereMouvementReduit } from '../animations/moteurAnimations';
import { MarqueKodanSombre } from '../composants/MarqueKodanSombre';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  ajouterCommande,
  ajouterDevis,
  ajouterLotVilla,
  ajouterMessageContact,
  ajouterProduit,
  ajouterReservationVilla,
  ajouterService,
  hydraterDashboardBackend,
  mettreAJourParametresSite,
  mettreAJourStatutCommande,
  mettreAJourStatutDevis,
  mettreAJourStatutMessage,
  mettreAJourStatutReservationVilla,
  modifierCommande,
  modifierDevis,
  modifierLotVilla,
  modifierMessageContact,
  modifierProduit,
  modifierReservationVilla,
  modifierService,
  supprimerCommande,
  supprimerDevis,
  supprimerLotVilla,
  supprimerMessageContact,
  supprimerProduit,
  supprimerReservationVilla,
  supprimerService,
} from '../magasin/trancheBackoffice';
import { changerDevise } from '../magasin/tranchePanier';
import type {
  CommandeClient,
  DemandeDevisEnregistree,
  LotVillaDuplex,
  MessageContact,
  ParametresSiteKodan,
  ProduitCatalogue,
  ReservationVilla,
  SectionBackoffice,
  ServiceKodan,
  StatutCommande,
  StatutDevis,
  StatutMessageContact,
  StatutReservationVilla,
} from '../modeles/kodan.types';
import { extraireMessageErreurApi } from '../services/clientApi';
import {
  changerMotDePasseAdminBackend,
  mettreAJourProfilAdminBackend,
  type SessionAdminMemoire,
} from '../services/securiteBackoffice';
import { definirNumeroWhatsAppActif } from '../services/whatsapp';
import { serviceAdminApi } from '../services/serviceAdminApi';
import { PortailAuthBackoffice } from '../composants/backoffice/PortailAuthBackoffice';
import { TransitionAccesDashboard } from '../composants/backoffice/TransitionAccesDashboard';
import {
  VueCatalogueProduits,
  VueServicesExpertises,
} from '../composants/backoffice/VueCatalogueServices';
import {
  VueCommandes,
  VueDevis,
} from '../composants/backoffice/VueCommandesDevis';
import {
  VueMessagesContact,
  VueParametresBackoffice,
} from '../composants/backoffice/VueMessagesParametres';
import { VueProfilAdmin } from '../composants/backoffice/VueProfilAdmin';
import { VueTableauDeBord } from '../composants/backoffice/VueTableauDeBord';
import { VueVillasPromo } from '../composants/backoffice/VueVillasPromo';

interface ProprietesPageBackoffice {
  surQuitterSitePublic: () => void;
}

const ELEMENTS_MENU: {
  id: SectionBackoffice;
  libelle: string;
  icone: 'dashboard' | 'commandes' | 'devis' | 'villas' | 'produits' | 'services' | 'messages' | 'parametres' | 'profil';
}[] = [
  { id: 'tableau-de-bord', libelle: 'Tableau de bord', icone: 'dashboard' },
  { id: 'commandes', libelle: 'Commandes', icone: 'commandes' },
  { id: 'devis', libelle: 'Demandes de devis', icone: 'devis' },
  { id: 'villas', libelle: '12 Villas Duplex', icone: 'villas' },
  { id: 'produits', libelle: 'Catalogue produits', icone: 'produits' },
  { id: 'services', libelle: 'Services & Pôles', icone: 'services' },
  { id: 'messages', libelle: 'Messages contact', icone: 'messages' },
  { id: 'parametres', libelle: 'Paramètres & API', icone: 'parametres' },
  { id: 'profil', libelle: 'Profil', icone: 'profil' },
];

const BASE_ROUTE_BACKOFFICE = '/backoffice-kodan';
const SECTIONS_VALIDES = new Set<SectionBackoffice>(
  ELEMENTS_MENU.map((m) => m.id)
);

function lireSectionDepuisUrl(): SectionBackoffice {
  if (typeof window === 'undefined') return 'tableau-de-bord';
  const chemin = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase().replace(/^#/, '').replace(/\/+$/, '');
  const source = chemin.startsWith(BASE_ROUTE_BACKOFFICE) ? chemin : hash;
  if (!source.startsWith(`${BASE_ROUTE_BACKOFFICE}/`)) {
    return 'tableau-de-bord';
  }
  const segment = source.slice(BASE_ROUTE_BACKOFFICE.length + 1).split('/')[0] as SectionBackoffice;
  return SECTIONS_VALIDES.has(segment) ? segment : 'tableau-de-bord';
}

function construireUrlSectionBackoffice(section: SectionBackoffice): string {
  return section === 'tableau-de-bord'
    ? BASE_ROUTE_BACKOFFICE
    : `${BASE_ROUTE_BACKOFFICE}/${section}`;
}

function ecrireUrlSectionBackoffice(section: SectionBackoffice): void {
  if (typeof window === 'undefined') return;
  const cible = construireUrlSectionBackoffice(section);
  const actuel = window.location.pathname.replace(/\/+$/, '');
  if (actuel === cible) return;
  try {
    window.history.pushState({ section }, '', cible);
  } catch {
    window.location.hash = cible;
  }
}

export function PageBackoffice({ surQuitterSitePublic }: ProprietesPageBackoffice) {
  const dispatch = utiliserDispatchKodan();
  const backoffice = utiliserSelecteurKodan((e) => e.backoffice);
  const { devise } = utiliserSelecteurKodan((e) => e.panier);

  // Session admin conservée uniquement en mémoire React (jamais dans localStorage/sessionStorage)
  const [sessionAdmin, definirSessionAdmin] =
    useState<SessionAdminMemoire | null>(null);
  const [sessionEnTransition, definirSessionEnTransition] =
    useState<SessionAdminMemoire | null>(null);
  const [sectionActive, definirSectionActive] = useState<SectionBackoffice>(() =>
    lireSectionDepuisUrl()
  );
  const [menuMobileOuvert, definirMenuMobileOuvert] = useState(false);
  const [notifsOuvertes, definirNotifsOuvertes] = useState(false);
  const [notifsLuesIds, definirNotifsLuesIds] = useState<string[]>([]);
  const [erreurApi, definirErreurApi] = useState<string | null>(null);
  const notifsRef = useRef<HTMLDivElement>(null);
  const [signalAjout, definirSignalAjout] = useState<{
    section: SectionBackoffice;
    compteur: number;
  }>({ section: 'tableau-de-bord', compteur: 0 });
  const contenuSectionRef = useRef<HTMLDivElement>(null);

  const signalerErreurApi = useCallback((err: unknown) => {
    const msg = extraireMessageErreurApi(
      err,
      'Échec de la synchronisation avec le serveur API.'
    );
    console.error('[KODAN Backoffice] Erreur API :', err);
    definirErreurApi(msg);
  }, []);

  useEffect(() => {
    if (!sessionAdmin || prefereMouvementReduit() || !contenuSectionRef.current) {
      return;
    }
    const tween = gsap.fromTo(
      contenuSectionRef.current,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.36,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
    return () => {
      tween.kill();
    };
  }, [sectionActive, sessionAdmin]);

  // Synchronisation avec les boutons Précédent / Suivant du navigateur
  useEffect(() => {
    const synchroniserDepuisUrl = () => {
      definirSectionActive(lireSectionDepuisUrl());
    };
    window.addEventListener('popstate', synchroniserDepuisUrl);
    window.addEventListener('hashchange', synchroniserDepuisUrl);
    return () => {
      window.removeEventListener('popstate', synchroniserDepuisUrl);
      window.removeEventListener('hashchange', synchroniserDepuisUrl);
    };
  }, []);

  const naviguerSectionBackoffice = (
    section: SectionBackoffice,
    ouvrirAjout = false
  ) => {
    definirSectionActive(section);
    ecrireUrlSectionBackoffice(section);
    definirMenuMobileOuvert(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (ouvrirAjout) {
      definirSignalAjout((prev) => ({
        section,
        compteur: prev.compteur + 1,
      }));
    } else {
      definirSignalAjout({ section: 'tableau-de-bord', compteur: 0 });
    }
  };

  // Consomme le signal d'ouverture rapide dès que la vue cible est montée
  useEffect(() => {
    if (signalAjout.compteur === 0) return;
    const id = window.setTimeout(() => {
      definirSignalAjout({ section: 'tableau-de-bord', compteur: 0 });
    }, 0);
    return () => window.clearTimeout(id);
  }, [signalAjout]);

  // Synchronisation automatique du dashboard exclusivement depuis le backend REST
  const chargerDashboard = useCallback(
    async (token: string) => {
      try {
        definirErreurApi(null);
        const donnees = await serviceAdminApi.recupererDashboard(token);
        dispatch(hydraterDashboardBackend(donnees));
      } catch (err) {
        signalerErreurApi(err);
      }
    },
    [dispatch, signalerErreurApi]
  );

  useEffect(() => {
    if (!sessionAdmin) return;
    void chargerDashboard(sessionAdmin.jetonBearer);
  }, [sessionAdmin, chargerDashboard]);

  const toutesLesCommandes = backoffice.commandes;
  const tousLesDevis = backoffice.devis;

  const gererChangementMdp = async (nouveauMdp: string) => {
    if (!sessionAdmin) return;
    await changerMotDePasseAdminBackend(sessionAdmin.jetonBearer, nouveauMdp);
  };

  const gererMiseAJourProfil = async (donnees: {
    nomComplet: string;
    email: string;
  }) => {
    if (!sessionAdmin) return;
    const nouvelleSession = await mettreAJourProfilAdminBackend(
      sessionAdmin.jetonBearer,
      donnees
    );
    definirSessionAdmin(nouvelleSession);
  };

  // Notifications temps réel calculées depuis les données API du Backoffice
  const notifications = useMemo(() => {
    const liste: {
      id: string;
      section: SectionBackoffice;
      titre: string;
      detail: string;
      date: string;
    }[] = [];

    for (const c of toutesLesCommandes) {
      if (c.statut === 'Confirmée') {
        liste.push({
          id: `notif-cmd-${c.id}`,
          section: 'commandes',
          titre: `Nouvelle commande ${c.reference}`,
          detail: `${c.client.nomComplet} · ${c.modeLivraison}`,
          date: c.dateCreation,
        });
      }
    }
    for (const d of tousLesDevis) {
      if (d.statut === 'Étude en cours') {
        liste.push({
          id: `notif-dev-${d.id}`,
          section: 'devis',
          titre: `Demande de devis ${d.reference}`,
          detail: `${d.client.nomComplet}${d.client.entreprise ? ` · ${d.client.entreprise}` : ''}`,
          date: d.dateSoumission,
        });
      }
    }
    for (const r of backoffice.reservationsVillas) {
      if (r.statut === 'Nouvelle') {
        liste.push({
          id: `notif-vil-${r.id}`,
          section: 'villas',
          titre: `Demande visite ${r.reference}`,
          detail: `${r.nomComplet} · ${r.lotNom}`,
          date: r.dateCreation,
        });
      }
    }
    for (const m of backoffice.messagesContact) {
      if (m.statut === 'Nouveau') {
        liste.push({
          id: `notif-msg-${m.id}`,
          section: 'messages',
          titre: `Message de ${m.nom}`,
          detail: m.besoin,
          date: m.dateCreation,
        });
      }
    }

    return liste.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  }, [
    toutesLesCommandes,
    tousLesDevis,
    backoffice.reservationsVillas,
    backoffice.messagesContact,
  ]);

  const notificationsNonLues = useMemo(
    () => notifications.filter((n) => !notifsLuesIds.includes(n.id)),
    [notifications, notifsLuesIds]
  );

  useEffect(() => {
    if (!notifsOuvertes) return;
    const gererClicExterieur = (ev: MouseEvent) => {
      if (notifsRef.current && !notifsRef.current.contains(ev.target as Node)) {
        definirNotifsOuvertes(false);
      }
    };
    document.addEventListener('mousedown', gererClicExterieur);
    return () => document.removeEventListener('mousedown', gererClicExterieur);
  }, [notifsOuvertes]);

  const token = sessionAdmin?.jetonBearer ?? '';

  // Commandes CRUD (100 % API)
  const gererAjoutCommande = (cmd: CommandeClient) => {
    if (!token) return;
    serviceAdminApi
      .creerCommande(token, cmd)
      .then((creee) => {
        definirErreurApi(null);
        dispatch(ajouterCommande(creee));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationCommande = (cmd: CommandeClient) => {
    if (!token) return;
    serviceAdminApi
      .modifierCommande(token, cmd)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierCommande(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererStatutCommande = (id: string, statut: StatutCommande) => {
    if (!token) return;
    serviceAdminApi
      .changerStatutCommande(token, id, statut)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(mettreAJourStatutCommande({ id: maj.id, statut: maj.statut }));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionCommande = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerCommande(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerCommande(id));
      })
      .catch(signalerErreurApi);
  };

  // Devis CRUD (100 % API)
  const gererAjoutDevis = (devis: DemandeDevisEnregistree) => {
    if (!token) return;
    serviceAdminApi
      .creerDevis(token, devis)
      .then((cree) => {
        definirErreurApi(null);
        dispatch(ajouterDevis(cree));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationDevis = (devis: DemandeDevisEnregistree) => {
    if (!token) return;
    serviceAdminApi
      .modifierDevis(token, devis)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierDevis(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererStatutDevis = (id: string, statut: StatutDevis) => {
    if (!token) return;
    serviceAdminApi
      .changerStatutDevis(token, id, statut)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(mettreAJourStatutDevis({ id: maj.id, statut: maj.statut }));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionDevis = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerDevis(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerDevis(id));
      })
      .catch(signalerErreurApi);
  };

  // Produits CRUD (100 % API)
  const gererAjoutProduit = (p: ProduitCatalogue) => {
    if (!token) return;
    serviceAdminApi
      .creerProduit(token, p)
      .then((cree) => {
        definirErreurApi(null);
        dispatch(ajouterProduit(cree));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationProduit = (p: ProduitCatalogue) => {
    if (!token) return;
    serviceAdminApi
      .modifierProduit(token, p)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierProduit(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionProduit = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerProduit(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerProduit(id));
      })
      .catch(signalerErreurApi);
  };

  // Services CRUD (100 % API)
  const gererAjoutService = (s: ServiceKodan) => {
    if (!token) return;
    serviceAdminApi
      .creerService(token, s)
      .then((cree) => {
        definirErreurApi(null);
        dispatch(ajouterService(cree));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationService = (s: ServiceKodan) => {
    if (!token) return;
    serviceAdminApi
      .modifierService(token, s)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierService(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionService = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerService(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerService(id));
      })
      .catch(signalerErreurApi);
  };

  // Lots Villas & Réservations CRUD (100 % API)
  const gererAjoutLotVilla = (lot: LotVillaDuplex) => {
    if (!token) return;
    serviceAdminApi
      .creerLotVilla(token, lot)
      .then((cree) => {
        definirErreurApi(null);
        dispatch(ajouterLotVilla(cree));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationLotVilla = (lot: LotVillaDuplex) => {
    if (!token) return;
    serviceAdminApi
      .modifierLotVilla(token, lot)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierLotVilla(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionLotVilla = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerLotVilla(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerLotVilla(id));
      })
      .catch(signalerErreurApi);
  };

  const gererAjoutReservationVilla = (res: ReservationVilla) => {
    if (!token) return;
    serviceAdminApi
      .creerReservationVilla(token, res)
      .then((creee) => {
        definirErreurApi(null);
        dispatch(ajouterReservationVilla(creee));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationReservationVilla = (res: ReservationVilla) => {
    if (!token) return;
    serviceAdminApi
      .modifierReservationVilla(token, res)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierReservationVilla(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererStatutReservationVilla = (
    id: string,
    statut: StatutReservationVilla
  ) => {
    if (!token) return;
    serviceAdminApi
      .changerStatutReservationVilla(token, id, statut)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(
          mettreAJourStatutReservationVilla({ id: maj.id, statut: maj.statut })
        );
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionReservationVilla = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerReservationVilla(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerReservationVilla(id));
      })
      .catch(signalerErreurApi);
  };

  // Messages Contact CRUD (100 % API)
  const gererAjoutMessage = (m: MessageContact) => {
    if (!token) return;
    serviceAdminApi
      .creerMessage(token, m)
      .then((cree) => {
        definirErreurApi(null);
        dispatch(ajouterMessageContact(cree));
      })
      .catch(signalerErreurApi);
  };

  const gererModificationMessage = (m: MessageContact) => {
    if (!token) return;
    serviceAdminApi
      .modifierMessage(token, m)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(modifierMessageContact(maj));
      })
      .catch(signalerErreurApi);
  };

  const gererStatutMessage = (id: string, statut: StatutMessageContact) => {
    if (!token) return;
    serviceAdminApi
      .changerStatutMessage(token, id, statut)
      .then((maj) => {
        definirErreurApi(null);
        dispatch(mettreAJourStatutMessage({ id: maj.id, statut: maj.statut }));
      })
      .catch(signalerErreurApi);
  };

  const gererSuppressionMessage = (id: string) => {
    if (!token) return;
    serviceAdminApi
      .supprimerMessage(token, id)
      .then(() => {
        definirErreurApi(null);
        dispatch(supprimerMessageContact(id));
      })
      .catch(signalerErreurApi);
  };

  // Paramètres Site (100 % API)
  const gererSauvegardeParametres = (p: Partial<ParametresSiteKodan>) => {
    if (!token) return;
    serviceAdminApi
      .sauvegarderParametres(token, p)
      .then((maj) => {
        definirErreurApi(null);
        definirNumeroWhatsAppActif(maj.whatsappNumero);
        dispatch(mettreAJourParametresSite(maj));
      })
      .catch(signalerErreurApi);
  };

  const exporterSauvegardeJson = () => {
    const sauvegarde = {
      exportDate: new Date().toISOString(),
      commandes: toutesLesCommandes,
      devis: tousLesDevis,
      lotsVillas: backoffice.lotsVillas,
      reservationsVillas: backoffice.reservationsVillas,
      produits: backoffice.produits,
      services: backoffice.services,
      messagesContact: backoffice.messagesContact,
      parametresSite: backoffice.parametresSite,
    };
    const blob = new Blob([JSON.stringify(sauvegarde, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kodan-backoffice-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };



  const titreSectionCourante =
    ELEMENTS_MENU.find((m) => m.id === sectionActive)?.libelle ??
    'Tableau de bord';

  const renderIcone = (icone: (typeof ELEMENTS_MENU)[number]['icone']) => {
    const cls = 'h-4 w-4 shrink-0';
    switch (icone) {
      case 'dashboard':
        return <LayoutDashboard className={cls} aria-hidden="true" />;
      case 'commandes':
        return <ShoppingBag className={cls} aria-hidden="true" />;
      case 'devis':
        return <FileText className={cls} aria-hidden="true" />;
      case 'villas':
        return <Building2 className={cls} aria-hidden="true" />;
      case 'produits':
        return <Package className={cls} aria-hidden="true" />;
      case 'services':
        return <Briefcase className={cls} aria-hidden="true" />;
      case 'messages':
        return <Mail className={cls} aria-hidden="true" />;
      case 'parametres':
        return <Settings className={cls} aria-hidden="true" />;
      case 'profil':
        return <User className={cls} aria-hidden="true" />;
    }
  };

  const contenuSidebar = (
    <div className="flex h-full flex-col justify-between bg-[#102820] text-[#f7f5ef]">
      <div>
        <div className="flex items-center justify-between border-b border-[#c5a46d]/20 bg-gradient-to-b from-[#143329] to-[#102820] px-4 py-4">
          <MarqueKodanSombre sousTitre="Console Direction" taille="compact" />
          <button
            type="button"
            onClick={() => definirMenuMobileOuvert(false)}
            aria-label="Fermer le menu"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[#d0d9d3] hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Navigation Backoffice" className="space-y-1 px-3 py-4">
          {ELEMENTS_MENU.map((item) => {
            const actif = sectionActive === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => naviguerSectionBackoffice(item.id, false)}
                className={`flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-sm px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors ${
                  actif
                    ? 'bg-[#183b32] text-white'
                    : 'text-[#C7CBC6] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className={actif ? 'text-[#c5a46d]' : 'text-[#8FA099]'}>
                  {renderIcone(item.icone)}
                </span>
                <span className="truncate">{item.libelle}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 p-4 text-xs">
        <button
          type="button"
          onClick={() => naviguerSectionBackoffice('profil', false)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-2 py-2 text-left transition-colors hover:bg-white/5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#183b32] text-[#c5a46d]">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-white">
              {sessionAdmin?.nomComplet ?? 'Administrateur'}
            </span>
            <span className="block truncate text-[11px] text-[#9CA39E]">
              Mon profil
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={surQuitterSitePublic}
          className="flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-sm border border-white/15 px-3 text-xs font-medium text-[#e6e9e5] transition-colors hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
          <span>Voir le site public</span>
        </button>

        <button
          type="button"
          onClick={() => definirSessionAdmin(null)}
          className="flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-sm px-3 text-xs font-medium text-[#C7CBC6] transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {!sessionAdmin ? (
        <PortailAuthBackoffice
          surAuthentification={(session) => definirSessionEnTransition(session)}
          surQuitterSitePublic={surQuitterSitePublic}
        />
      ) : (
        <div className="flex min-h-screen bg-[#f7f5ef] text-[#17231f]">
      {/* Sidebar desktop 260px */}
      <aside className="hidden w-[260px] shrink-0 border-r border-[#183b32] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {contenuSidebar}
        </div>
      </aside>

      {/* Drawer mobile */}
      {menuMobileOuvert && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[260px] shrink-0 shadow-2xl">{contenuSidebar}</div>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => definirMenuMobileOuvert(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      {/* Espace de travail principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre supérieure contextuelle compacte */}
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between gap-4 border-b border-[#e8e8e2] bg-white px-4 sm:px-5 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => definirMenuMobileOuvert(true)}
              aria-label="Ouvrir la navigation"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#e8e8e2] text-[#17231f] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <nav
              aria-label="Fil d'Ariane Backoffice"
              className="flex min-w-0 items-center gap-2 text-xs"
            >
              <span className="hidden font-medium text-[#69736e] sm:inline">
                KODAN Admin
              </span>
              <span aria-hidden="true" className="hidden text-[#69736e] sm:inline">
                /
              </span>
              <span className="truncate text-sm font-semibold text-[#17231f]">
                {titreSectionCourante}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="inline-flex rounded-sm border border-[#e8e8e2] bg-[#f7f5ef] p-0.5">
              {(['XOF', 'EUR'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => dispatch(changerDevise(d))}
                  className={`cursor-pointer rounded-xs px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                    devise === d
                      ? 'bg-[#183b32] text-white'
                      : 'text-[#69736e] hover:text-[#17231f]'
                  }`}
                >
                  {d === 'XOF' ? 'FCFA' : 'EUR'}
                </button>
              ))}
            </div>

            {/* Centre de notifications */}
            <div ref={notifsRef} className="relative">
              <button
                type="button"
                onClick={() => definirNotifsOuvertes((v) => !v)}
                aria-label="Notifications"
                aria-expanded={notifsOuvertes}
                className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] text-[#17231f] transition-colors hover:border-[#183b32]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {notificationsNonLues.length > 0 && (
                  <span className="chiffres-tabulaires absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#c5a46d] px-1 text-[10px] font-bold text-[#102820]">
                    {notificationsNonLues.length}
                  </span>
                )}
              </button>

              {notifsOuvertes && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-sm border border-[#e8e8e2] bg-white shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-[#e8e8e2] bg-[#fbfbf9] px-4 py-2.5">
                    <span className="text-xs font-semibold text-[#17231f]">
                      Notifications ({notificationsNonLues.length})
                    </span>
                    {notificationsNonLues.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          definirNotifsLuesIds(notifications.map((n) => n.id))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#9a7b45] hover:text-[#183b32]"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Tout marquer comme lu</span>
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-[#69736e]">
                      Aucune nouvelle notification pour le moment.
                    </div>
                  ) : (
                    <ul className="max-h-80 divide-y divide-[#e8e8e2] overflow-y-auto">
                      {notifications.map((n) => {
                        const estLue = notifsLuesIds.includes(n.id);
                        return (
                          <li key={n.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (!estLue) {
                                  definirNotifsLuesIds((prev) => [...prev, n.id]);
                                }
                                definirNotifsOuvertes(false);
                                naviguerSectionBackoffice(n.section, false);
                              }}
                              className={`flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#f7f5ef] ${
                                estLue ? 'opacity-65' : 'bg-white'
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  estLue ? 'bg-[#e8e8e2]' : 'bg-[#c5a46d]'
                                }`}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-semibold text-[#17231f]">
                                  {n.titre}
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-[#69736e]">
                                  {n.detail}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Raccourci Profil administrateur */}
            <button
              type="button"
              onClick={() => naviguerSectionBackoffice('profil', false)}
              className={`inline-flex min-h-[32px] cursor-pointer items-center gap-2 rounded-sm border px-2.5 text-xs font-medium transition-colors ${
                sectionActive === 'profil'
                  ? 'border-[#183b32] bg-[#183b32] text-white'
                  : 'border-[#e8e8e2] bg-[#fbfbf9] text-[#17231f] hover:border-[#183b32]'
              }`}
            >
              <User className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
              <span className="hidden sm:inline">Profil</span>
            </button>
          </div>
        </header>

        {/* Contenu de la section active (espacement compact) */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-3 py-4 sm:px-5 lg:px-6 lg:py-4">
          {erreurApi && (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between gap-3 rounded-sm border border-[#DC2626]/30 bg-[#DC2626]/5 px-4 py-2.5 text-xs font-medium text-[#991B1B]"
            >
              <span>{erreurApi}</span>
              <button
                type="button"
                onClick={() => definirErreurApi(null)}
                className="cursor-pointer font-semibold underline"
              >
                Fermer
              </button>
            </div>
          )}
          <div ref={contenuSectionRef}>
          {sectionActive === 'tableau-de-bord' && (
            <VueTableauDeBord
              commandes={toutesLesCommandes}
              devis={tousLesDevis}
              lotsVillas={backoffice.lotsVillas}
              reservationsVillas={backoffice.reservationsVillas}
              messages={backoffice.messagesContact}
              produits={backoffice.produits}
              services={backoffice.services}
              devise={devise}
              surAllerSection={naviguerSectionBackoffice}
              surExporterJson={exporterSauvegardeJson}
            />
          )}

          {sectionActive === 'commandes' && (
            <VueCommandes
              commandes={toutesLesCommandes}
              produits={backoffice.produits}
              devise={devise}
              ouvrirAjoutSignal={
                signalAjout.section === 'commandes' ? signalAjout.compteur : 0
              }
              surAjouter={gererAjoutCommande}
              surModifier={gererModificationCommande}
              surChangerStatut={gererStatutCommande}
              surSupprimer={gererSuppressionCommande}
            />
          )}

          {sectionActive === 'devis' && (
            <VueDevis
              devis={tousLesDevis}
              devise={devise}
              ouvrirAjoutSignal={
                signalAjout.section === 'devis' ? signalAjout.compteur : 0
              }
              surAjouter={gererAjoutDevis}
              surModifier={gererModificationDevis}
              surChangerStatut={gererStatutDevis}
              surSupprimer={gererSuppressionDevis}
            />
          )}

          {sectionActive === 'villas' && (
            <VueVillasPromo
              lots={backoffice.lotsVillas}
              reservations={backoffice.reservationsVillas}
              devise={devise}
              ouvrirAjoutSignal={
                signalAjout.section === 'villas' ? signalAjout.compteur : 0
              }
              surAjouterLot={gererAjoutLotVilla}
              surModifierLot={gererModificationLotVilla}
              surSupprimerLot={gererSuppressionLotVilla}
              surAjouterReservation={gererAjoutReservationVilla}
              surModifierReservation={gererModificationReservationVilla}
              surChangerStatutReservation={gererStatutReservationVilla}
              surSupprimerReservation={gererSuppressionReservationVilla}
            />
          )}

          {sectionActive === 'produits' && (
            <VueCatalogueProduits
              produits={backoffice.produits}
              devise={devise}
              ouvrirAjoutSignal={
                signalAjout.section === 'produits' ? signalAjout.compteur : 0
              }
              surAjouter={gererAjoutProduit}
              surModifier={gererModificationProduit}
              surSupprimer={gererSuppressionProduit}
            />
          )}

          {sectionActive === 'services' && (
            <VueServicesExpertises
              services={backoffice.services}
              devise={devise}
              ouvrirAjoutSignal={
                signalAjout.section === 'services' ? signalAjout.compteur : 0
              }
              surAjouter={gererAjoutService}
              surModifier={gererModificationService}
              surSupprimer={gererSuppressionService}
            />
          )}

          {sectionActive === 'messages' && (
            <VueMessagesContact
              messages={backoffice.messagesContact}
              surAjouter={gererAjoutMessage}
              surModifier={gererModificationMessage}
              surChangerStatut={gererStatutMessage}
              surSupprimer={gererSuppressionMessage}
            />
          )}

          {sectionActive === 'parametres' && (
            <VueParametresBackoffice
              parametres={backoffice.parametresSite}
              session={sessionAdmin}
              surSauvegarderParametres={gererSauvegardeParametres}
              surChangerMotDePasse={gererChangementMdp}
              surRechargerDonnees={() => {
                if (token) void chargerDashboard(token);
              }}
            />
          )}

          {sectionActive === 'profil' && (
            <VueProfilAdmin
              session={sessionAdmin}
              surMettreAJourProfil={gererMiseAJourProfil}
              surChangerMotDePasse={gererChangementMdp}
              surDeconnexion={() => definirSessionAdmin(null)}
            />
          )}
          </div>
        </main>
      </div>
        </div>
      )}

      {sessionEnTransition && (
        <TransitionAccesDashboard
          key="transition-backoffice-kodan"
          nomComplet={sessionEnTransition.nomComplet}
          surDashboardPret={() => definirSessionAdmin(sessionEnTransition)}
          surTermine={() => definirSessionEnTransition(null)}
        />
      )}
    </>
  );
}
