import type { ColorVariant, GarmentSilhouette } from '../types/fashion';

interface GarmentStudioPlateProps {
  silhouette: GarmentSilhouette;
  color: ColorVariant;
  productName: string;
  className?: string;
}

export function GarmentStudioPlate({
  silhouette,
  color,
  productName,
  className = '',
}: GarmentStudioPlateProps) {
  const primary = color.hex;
  const shadow = color.secondaryHex;
  const hardware = color.buttonHex;
  const strokeColor = 'rgba(20, 20, 19, 0.24)';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-b from-[#F5F2EC] via-[#EEEAE1] to-[#E5E0D5] flex items-center justify-center select-none ${className}`}
      data-active-color={color.name}
    >
      {/* Subtle architectural gallery frame lines */}
      <div className="absolute inset-3 border border-[#141413]/[0.06] pointer-events-none" />
      <div
        className="absolute bottom-6 w-3/5 h-4 rounded-full blur-md opacity-25 pointer-events-none transition-colors duration-300"
        style={{ backgroundColor: shadow }}
      />

      <svg
        viewBox="0 0 320 400"
        role="img"
        aria-label={`${productName} in ${color.name}`}
        className="w-[82%] h-[84%] drop-shadow-[0_14px_24px_rgba(20,20,19,0.08)] transition-all duration-300"
      >
        <defs>
          <linearGradient id={`grad-${silhouette}-${color.name.replace(/\s+/g, '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={shadow} />
          </linearGradient>
          <pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M 6 0 L 0 0 0 6" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.6" />
          </pattern>
        </defs>

        {silhouette === 'blazer' && (
          <g>
            {/* Sleeves */}
            <path d="M84 96 L46 258 L76 266 L104 146 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M236 96 L274 258 L244 266 L216 146 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            {/* Main body */}
            <path
              d="M116 66 L84 96 L96 312 L224 312 L236 96 L204 66 L160 158 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path
              d="M116 66 L84 96 L96 312 L224 312 L236 96 L204 66 L160 158 Z"
              fill="url(#weave)"
            />
            {/* Peak lapels */}
            <path d="M116 66 L100 132 L148 182 L160 158 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M204 66 L220 132 L172 182 L160 158 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            {/* Pocket flaps */}
            <rect x="108" y="232" width="38" height="8" rx="1" fill={shadow} stroke={strokeColor} strokeWidth="0.9" />
            <rect x="174" y="232" width="38" height="8" rx="1" fill={shadow} stroke={strokeColor} strokeWidth="0.9" />
            {/* Double-breasted buttons */}
            <circle cx="144" cy="196" r="4.2" fill={hardware} />
            <circle cx="176" cy="196" r="4.2" fill={hardware} />
            <circle cx="144" cy="224" r="4.2" fill={hardware} />
            <circle cx="176" cy="224" r="4.2" fill={hardware} />
            <circle cx="144" cy="252" r="4.2" fill={hardware} />
            <circle cx="176" cy="252" r="4.2" fill={hardware} />
          </g>
        )}

        {silhouette === 'trench' && (
          <g>
            {/* Sleeves */}
            <path d="M88 84 L48 256 L78 264 L106 138 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M232 84 L272 256 L242 264 L214 138 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            {/* Coat Skirt & Body */}
            <path
              d="M118 54 L88 84 L74 352 L246 352 L232 84 L202 54 L160 134 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path
              d="M118 54 L88 84 L74 352 L246 352 L232 84 L202 54 L160 134 Z"
              fill="url(#weave)"
            />
            {/* Storm collar & lapels */}
            <path d="M118 54 L98 118 L150 156 L160 134 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M202 54 L222 118 L170 156 L160 134 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            {/* Belt */}
            <rect x="82" y="198" width="156" height="14" rx="2" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <rect x="148" y="195" width="20" height="20" rx="2" fill="none" stroke={hardware} strokeWidth="2.5" />
            <path d="M150 212 L138 274 L152 276 L162 212 Z" fill={shadow} stroke={strokeColor} strokeWidth="1" />
            {/* Buttons */}
            <circle cx="144" cy="156" r="4" fill={hardware} />
            <circle cx="176" cy="156" r="4" fill={hardware} />
            <circle cx="144" cy="180" r="4" fill={hardware} />
            <circle cx="176" cy="180" r="4" fill={hardware} />
          </g>
        )}

        {silhouette === 'dress' && (
          <g>
            {/* Straps & Bodice */}
            <path d="M122 54 L126 112" stroke={primary} strokeWidth="7" strokeLinecap="round" />
            <path d="M198 54 L194 112" stroke={primary} strokeWidth="7" strokeLinecap="round" />
            <path
              d="M116 98 Q160 124 204 98 L210 176 Q160 186 110 176 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.3"
            />
            {/* Bias-cut flowing midi skirt */}
            <path
              d="M110 176 Q160 184 210 176 L246 346 Q160 364 74 346 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            {/* Drape folds */}
            <path d="M132 184 Q122 268 106 346" fill="none" stroke={shadow} strokeWidth="2" opacity="0.55" />
            <path d="M188 184 Q198 268 214 346" fill="none" stroke={shadow} strokeWidth="2" opacity="0.55" />
            <path d="M160 182 L160 350" fill="none" stroke={shadow} strokeWidth="1.2" opacity="0.35" />
          </g>
        )}

        {silhouette === 'knit' && (
          <g>
            {/* Sleeves */}
            <path d="M90 88 L46 254 L76 262 L106 140 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M230 88 L274 254 L244 262 L214 140 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            {/* Torso */}
            <path
              d="M120 68 Q160 88 200 68 L230 88 L222 308 L98 308 L90 88 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path
              d="M120 68 Q160 88 200 68 L230 88 L222 308 L98 308 L90 88 Z"
              fill="url(#weave)"
            />
            {/* Ribbed collar & hem */}
            <path d="M120 68 Q160 94 200 68 Q160 108 120 68 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <rect x="98" y="292" width="124" height="16" fill={shadow} stroke={strokeColor} strokeWidth="1" />
          </g>
        )}

        {silhouette === 'shirt' && (
          <g>
            <path d="M88 92 L46 258 L76 266 L104 144 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M232 92 L274 258 L244 266 L216 144 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path
              d="M122 66 L88 92 L98 314 Q160 328 222 314 L232 92 L198 66 L160 84 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.3"
            />
            {/* Spread collar */}
            <path d="M122 66 L160 84 L132 108 L114 82 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M198 66 L160 84 L188 108 L206 82 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            {/* Placket & Buttons */}
            <line x1="160" y1="84" x2="160" y2="318" stroke={strokeColor} strokeWidth="1" />
            {[114, 146, 178, 210, 242, 274].map((y) => (
              <circle key={y} cx="160" cy={y} r="2.8" fill={hardware} />
            ))}
          </g>
        )}

        {silhouette === 'overshirt' && (
          <g>
            <path d="M84 90 L44 260 L78 268 L104 142 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M236 90 L276 260 L242 268 L216 142 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path
              d="M120 64 L84 90 L94 318 L226 318 L236 90 L200 64 L160 84 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path d="M120 64 L160 84 L132 108 L112 80 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M200 64 L160 84 L188 108 L208 80 Z" fill={shadow} stroke={strokeColor} strokeWidth="1.1" />
            {/* Utility chest pockets */}
            <rect x="108" y="138" width="38" height="44" rx="2" fill={shadow} stroke={strokeColor} strokeWidth="1" />
            <rect x="174" y="138" width="38" height="44" rx="2" fill={shadow} stroke={strokeColor} strokeWidth="1" />
            <line x1="160" y1="84" x2="160" y2="318" stroke={strokeColor} strokeWidth="1.1" />
            {[114, 152, 190, 228, 266].map((y) => (
              <circle key={y} cx="160" cy={y} r="3.8" fill={hardware} />
            ))}
          </g>
        )}

        {(silhouette === 'trouser' || silhouette === 'denim') && (
          <g>
            {/* Waistband */}
            <rect x="98" y="54" width="124" height="22" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="160" cy="65" r="3.8" fill={hardware} />
            {/* Legs */}
            <path
              d="M98 76 L222 76 L236 352 L176 352 L160 176 L144 352 L84 352 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path
              d="M98 76 L222 76 L236 352 L176 352 L160 176 L144 352 L84 352 Z"
              fill="url(#weave)"
            />
            {/* Pleats or denim pockets */}
            {silhouette === 'trouser' ? (
              <>
                <line x1="126" y1="76" x2="114" y2="348" stroke={shadow} strokeWidth="1.3" opacity="0.6" />
                <line x1="194" y1="76" x2="206" y2="348" stroke={shadow} strokeWidth="1.3" opacity="0.6" />
              </>
            ) : (
              <>
                <path d="M98 108 Q122 108 128 76" fill="none" stroke={hardware} strokeWidth="1.5" />
                <path d="M222 108 Q198 108 192 76" fill="none" stroke={hardware} strokeWidth="1.5" />
                <line x1="160" y1="76" x2="160" y2="146" stroke={hardware} strokeWidth="1.2" />
              </>
            )}
          </g>
        )}

        {silhouette === 'skirt' && (
          <g>
            <rect x="114" y="64" width="92" height="18" fill={shadow} stroke={strokeColor} strokeWidth="1.2" />
            <path
              d="M114 82 L206 82 L248 340 Q160 356 72 340 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path d="M136 82 L114 342" fill="none" stroke={shadow} strokeWidth="1.8" opacity="0.5" />
            <path d="M184 82 L206 342" fill="none" stroke={shadow} strokeWidth="1.8" opacity="0.5" />
          </g>
        )}

        {silhouette === 'loafer' && (
          <g transform="translate(0, 30)">
            {/* Back shoe */}
            <path
              d="M72 220 C84 166, 134 152, 174 176 L246 210 C268 218, 272 238, 248 244 L72 244 Z"
              fill={shadow}
              stroke={strokeColor}
              strokeWidth="1.3"
            />
            {/* Front shoe */}
            <path
              d="M52 248 C64 190, 118 178, 162 202 L238 238 C264 246, 266 268, 242 272 L52 272 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            {/* Penny strap */}
            <path d="M118 192 L152 212 L144 226 L110 206 Z" fill={shadow} stroke={hardware} strokeWidth="1.1" />
            {/* Sole */}
            <path d="M52 272 L248 272 L244 282 L54 282 Z" fill="#1C1917" />
          </g>
        )}

        {silhouette === 'sneaker' && (
          <g transform="translate(0, 30)">
            <path
              d="M68 222 L120 182 L158 206 L242 222 C264 226, 266 248, 246 250 L68 250 Z"
              fill={shadow}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M52 248 L108 204 L152 228 L238 244 C264 248, 264 270, 242 272 L52 272 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            {/* Cupsole */}
            <rect x="50" y="270" width="198" height="16" rx="4" fill={hardware} stroke={strokeColor} strokeWidth="1" />
            {/* Laces */}
            <line x1="138" y1="214" x2="154" y2="210" stroke={hardware} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="152" y1="224" x2="168" y2="220" stroke={hardware} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="166" y1="234" x2="182" y2="230" stroke={hardware} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {silhouette === 'tote' && (
          <g>
            {/* Handles */}
            <path
              d="M118 140 C118 68, 202 68, 202 140"
              fill="none"
              stroke={shadow}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M118 140 C118 68, 202 68, 202 140"
              fill="none"
              stroke={primary}
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Structured Bag Body */}
            <path
              d="M68 140 L252 140 L236 332 L84 332 Z"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path d="M80 140 L92 332" stroke={shadow} strokeWidth="1.4" opacity="0.6" />
            <path d="M240 140 L228 332" stroke={shadow} strokeWidth="1.4" opacity="0.6" />
            {/* Brass hardware & foil wordmark */}
            <rect x="132" y="168" width="56" height="4" rx="2" fill={hardware} />
            <circle cx="98" cy="335" r="4" fill={hardware} />
            <circle cx="222" cy="335" r="4" fill={hardware} />
          </g>
        )}

        {silhouette === 'scarf' && (
          <g>
            <rect
              x="64"
              y="96"
              width="192"
              height="192"
              transform="rotate(-8 160 192)"
              fill={primary}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <rect
              x="80"
              y="112"
              width="160"
              height="160"
              transform="rotate(-8 160 192)"
              fill="none"
              stroke={secondaryHexOrFallback(color.secondaryHex)}
              strokeWidth="8"
            />
            <rect
              x="104"
              y="136"
              width="112"
              height="112"
              transform="rotate(-8 160 192)"
              fill="none"
              stroke={hardware}
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {/* Subtle colorway caption on bottom-left */}
      <span className="absolute bottom-2.5 left-3.5 text-[10px] tracking-[0.14em] uppercase text-[#5C5852] font-medium">
        {color.name}
      </span>
    </div>
  );
}

function secondaryHexOrFallback(hex: string) {
  return hex || '#B08D57';
}
