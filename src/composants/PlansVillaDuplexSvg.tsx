/**
 * Plans architecturaux vectoriels haute précision (Rez-de-chaussée & Étage)
 * de la Villa Duplex — Programme 12 Villas KODAN Immobilier (145,92 m² utiles).
 */
export function PlansVillaDuplexSvg({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full">
      <div
        className={`grid gap-4 ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        {/* PLAN REZ-DE-CHAUSSÉE */}
        <div className="rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[#E2DBD0] pb-2">
            <span className="text-[11px] font-semibold text-[#123A2D]">
              PLAN REZ-DE-CHAUSSÉE
            </span>
            <span className="chiffres-tabulaires text-[11px] font-medium text-[#96712E]">
              Espace Réception · ~74 m²
            </span>
          </div>

          <svg
            viewBox="0 0 280 330"
            role="img"
            aria-label="Plan architectural du rez-de-chaussée : terrasse arrière, cuisine indépendante, escalier, grand séjour salle à manger, terrasse avant et accès véhicules"
            className="mx-auto h-auto w-full max-w-[260px]"
          >
            {/* Emprise parcelle */}
            <rect
              x="16"
              y="14"
              width="248"
              height="302"
              fill="#FFFFFF"
              stroke="#E2DBD0"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />

            {/* Cour & accès véhicule côté droit */}
            <rect
              x="194"
              y="22"
              width="62"
              height="286"
              fill="#F4F1EA"
              stroke="#C5A059"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            <text
              x="225"
              y="140"
              textAnchor="middle"
              fill="#5D635E"
              fontSize="8.5"
              fontWeight="600"
              transform="rotate(-90 225 140)"
            >
              COUR & ACCÈS VÉHICULE
            </text>
            <rect
              x="204"
              y="228"
              width="42"
              height="68"
              rx="4"
              fill="none"
              stroke="#96712E"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <text
              x="225"
              y="265"
              textAnchor="middle"
              fill="#96712E"
              fontSize="7.5"
              fontWeight="600"
            >
              PARKING
            </text>

            {/* Enveloppe bâtie RDC */}
            <rect
              x="24"
              y="22"
              width="170"
              height="286"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="2.5"
            />

            {/* Terrasse arrière + Escalier + WC */}
            <rect
              x="24"
              y="22"
              width="98"
              height="48"
              fill="#F4F1EA"
              stroke="#123A2D"
              strokeWidth="1.2"
            />
            <text x="73" y="49" textAnchor="middle" fill="#141715" fontSize="8" fontWeight="600">
              TERRASSE ARRIÈRE
            </text>

            {/* Cage d'escalier */}
            <rect
              x="122"
              y="22"
              width="72"
              height="48"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            {[0, 1, 2, 3, 4, 5].map((s) => (
              <line
                key={s}
                x1={128 + s * 10}
                y1="22"
                x2={128 + s * 10}
                y2="52"
                stroke="#5D635E"
                strokeWidth="0.9"
              />
            ))}
            <text x="158" y="64" textAnchor="middle" fill="#5D635E" fontSize="7" fontWeight="600">
              ESCALIER · WC
            </text>

            {/* Cuisine indépendante */}
            <rect
              x="24"
              y="70"
              width="112"
              height="68"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="1.5"
            />
            {/* Plan de travail en L */}
            <path
              d="M 27 73 H 78 V 87 H 41 V 135 H 27 Z"
              fill="#123A2D"
              fillOpacity="0.14"
              stroke="#123A2D"
              strokeWidth="0.9"
            />
            <text x="86" y="106" textAnchor="middle" fill="#141715" fontSize="8.5" fontWeight="600">
              CUISINE
            </text>
            <text x="86" y="118" textAnchor="middle" fill="#5D635E" fontSize="7">
              Indépendante
            </text>

            {/* Dégagement / Entrée latérale */}
            <rect
              x="136"
              y="70"
              width="58"
              height="68"
              fill="#FAF8F4"
              stroke="#123A2D"
              strokeWidth="1.2"
            />
            <text x="165" y="107" textAnchor="middle" fill="#5D635E" fontSize="7.5" fontWeight="600">
              HALL
            </text>

            {/* Grand Séjour + Salle à manger */}
            <rect
              x="24"
              y="138"
              width="170"
              height="122"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="1.5"
            />
            {/* Table salle à manger stylisée */}
            <rect
              x="64"
              y="152"
              width="52"
              height="24"
              rx="2"
              fill="none"
              stroke="#C5A059"
              strokeWidth="1.1"
            />
            <text x="109" y="196" textAnchor="middle" fill="#141715" fontSize="9.5" fontWeight="700">
              GRAND SÉJOUR
            </text>
            <text x="109" y="209" textAnchor="middle" fill="#5D635E" fontSize="8">
              & Salle à manger lumineuse
            </text>
            {/* Canapé L stylisé */}
            <path
              d="M 42 222 H 126 V 244 H 108 V 234 H 42 Z"
              fill="#123A2D"
              fillOpacity="0.09"
              stroke="#123A2D"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />

            {/* Baie vitrée avant */}
            <line x1="44" y1="260" x2="152" y2="260" stroke="#C5A059" strokeWidth="3.2" />

            {/* Terrasse avant */}
            <rect
              x="24"
              y="260"
              width="170"
              height="48"
              fill="#F4F1EA"
              stroke="#123A2D"
              strokeWidth="1.5"
            />
            <text x="109" y="288" textAnchor="middle" fill="#123A2D" fontSize="8.5" fontWeight="700">
              TERRASSE AVANT & PORCHE
            </text>
          </svg>
        </div>

        {/* PLAN ÉTAGE */}
        <div className="rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[#E2DBD0] pb-2">
            <span className="text-[11px] font-semibold text-[#123A2D]">
              PLAN ÉTAGE (R+1)
            </span>
            <span className="chiffres-tabulaires text-[11px] font-medium text-[#96712E]">
              Espace Nuit · ~72 m²
            </span>
          </div>

          <svg
            viewBox="0 0 280 330"
            role="img"
            aria-label="Plan architectural de l'étage : 3 chambres autonomes avec salles d'eau privatives et suite parentale avec balcon"
            className="mx-auto h-auto w-full max-w-[260px]"
          >
            {/* Axes architecturaux A-E */}
            {['A', 'B', 'C', 'D', 'E'].map((axe, i) => {
              const y = 38 + i * 64;
              return (
                <g key={axe}>
                  <line
                    x1="14"
                    y1={y}
                    x2="266"
                    y2={y}
                    stroke="#C5A059"
                    strokeOpacity="0.25"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                  <text x="8" y={y + 3} fill="#96712E" fontSize="7.5" fontWeight="600">
                    {axe}
                  </text>
                </g>
              );
            })}

            {/* Enveloppe bâtie Étage */}
            <rect
              x="30"
              y="22"
              width="216"
              height="286"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="2.5"
            />

            {/* Chambre 3 autonome (arrière gauche) */}
            <rect
              x="30"
              y="22"
              width="124"
              height="86"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            <text x="92" y="61" textAnchor="middle" fill="#141715" fontSize="8.5" fontWeight="700">
              CHAMBRE 3
            </text>
            <text x="92" y="74" textAnchor="middle" fill="#5D635E" fontSize="7.5">
              Autonome + SDE
            </text>

            {/* Escalier arrivée + Salle d'eau 3 */}
            <rect
              x="154"
              y="22"
              width="92"
              height="86"
              fill="#FAF8F4"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            <text x="200" y="58" textAnchor="middle" fill="#123A2D" fontSize="7.5" fontWeight="600">
              SDE 3 & PALIER
            </text>
            {[0, 1, 2, 3, 4].map((s) => (
              <line
                key={s}
                x1={172 + s * 11}
                y1="72"
                x2={172 + s * 11}
                y2="108"
                stroke="#5D635E"
                strokeWidth="0.8"
              />
            ))}

            {/* Chambre 2 autonome (milieu gauche) */}
            <rect
              x="30"
              y="108"
              width="124"
              height="84"
              fill="#FFFFFF"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            <text x="92" y="147" textAnchor="middle" fill="#141715" fontSize="8.5" fontWeight="700">
              CHAMBRE 2
            </text>
            <text x="92" y="160" textAnchor="middle" fill="#5D635E" fontSize="7.5">
              Autonome + SDE
            </text>

            {/* Couloir dégagement + SDE 2 */}
            <rect
              x="154"
              y="108"
              width="92"
              height="84"
              fill="#FAF8F4"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            <text x="200" y="148" textAnchor="middle" fill="#5D635E" fontSize="7.5" fontWeight="600">
              DÉGAGEMENT
            </text>
            <text x="200" y="160" textAnchor="middle" fill="#5D635E" fontSize="7">
              & Salle d’eau 2
            </text>

            {/* Suite Parentale (façade avant) */}
            <rect
              x="30"
              y="192"
              width="148"
              height="74"
              fill="#123A2D"
              fillOpacity="0.06"
              stroke="#123A2D"
              strokeWidth="1.5"
            />
            <text x="104" y="225" textAnchor="middle" fill="#123A2D" fontSize="9" fontWeight="700">
              SUITE PARENTALE
            </text>
            <text x="104" y="239" textAnchor="middle" fill="#5D635E" fontSize="7.5">
              Chambre principale + Dressing
            </text>

            {/* Salle de bain parentale */}
            <rect
              x="178"
              y="192"
              width="68"
              height="74"
              fill="#FAF8F4"
              stroke="#123A2D"
              strokeWidth="1.4"
            />
            <text x="212" y="228" textAnchor="middle" fill="#141715" fontSize="7.5" fontWeight="600">
              SDB
            </text>
            <text x="212" y="240" textAnchor="middle" fill="#5D635E" fontSize="7">
              Suite
            </text>

            {/* Baie vitrée vers balcon */}
            <line x1="50" y1="266" x2="158" y2="266" stroke="#C5A059" strokeWidth="3.2" />

            {/* Balcon privatif garde-corps verre */}
            <rect
              x="30"
              y="266"
              width="216"
              height="42"
              fill="#F4F1EA"
              stroke="#123A2D"
              strokeWidth="1.5"
            />
            <text x="138" y="290" textAnchor="middle" fill="#123A2D" fontSize="8.5" fontWeight="700">
              BALCON PRIVATIF · GARDE-CORPS VERRE
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
