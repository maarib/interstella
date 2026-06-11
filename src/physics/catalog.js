// catalog.js — Physical + visual properties for every body in the library.
// Positions and orbital params live in presets.js; this is the source of truth
// for what each object IS, not where it starts.

// ── Utilities ──────────────────────────────────────────────────────────────

const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
              '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

// Full mass label with M☉ unit (for tooltips, detail views)
export function formatMass(mass) {
  return `${formatMassShort(mass)} M☉`;
}

// Compact version for table cells — unit shown in column header.
// Uses e-notation for small values so they fit in a narrow column.
export function formatMassShort(mass) {
  if (mass >= 1e10) return `${(mass / 1e10).toFixed(1)}×10¹⁰`;
  if (mass >= 1e9)  return `${(mass / 1e9).toFixed(1)}×10⁹`;
  if (mass >= 1e6)  return `${(mass / 1e6).toFixed(1)}×10⁶`;
  if (mass >= 1e3)  return `${Math.round(mass)}`;
  if (mass >= 10)   return `${mass.toFixed(1)}`;
  if (mass >= 1)    return `${mass.toFixed(2)}`;
  return mass.toExponential(1); // "1.7e-7" — shorter than superscript form
}

// Visual radius in simulation AU units.
// Type-based floors + cube-root mass scaling. All values are dramatically
// inflated compared to physical reality — this is intentional for visibility
// at solar-system scale. Gas giants get radiusOverride in the catalog for
// a natural size hierarchy.
export function computeRadius(entry) {
  if (entry.radiusOverride !== undefined) return entry.radiusOverride;
  const SCALE = 0.42;
  const FLOOR = entry.type === 'star'         ? 0.25
              : entry.type === 'planet'        ? 0.08
              : entry.type === 'dwarf-planet'  ? 0.045
              : entry.type === 'moon'          ? 0.032
              : 0.04; // compact objects, etc.
  return Math.max(FLOOR, SCALE * Math.cbrt(entry.mass));
}

// ── Type → badge mapping ────────────────────────────────────────────────────
export const TYPE_META = {
  'star':        { badge: 'Star',         cls: 'badge-star'   },
  'planet':      { badge: 'Planet',       cls: 'badge-planet' },
  'dwarf-planet':{ badge: 'Dwarf',        cls: 'badge-dwarf'  },
  'moon':        { badge: 'Moon',         cls: 'badge-moon'   },
  'white-dwarf': { badge: 'White Dwarf',  cls: 'badge-wd'     },
  'neutron-star':{ badge: 'Neutron Star', cls: 'badge-ns'     },
  'pulsar':      { badge: 'Pulsar',       cls: 'badge-pulsar' },
  'stellar-bh':  { badge: 'Black Hole',   cls: 'badge-sbh'    },
  'imbh':        { badge: 'IMBH',         cls: 'badge-sbh'    },
  'smbh':        { badge: 'SMBH',         cls: 'badge-smbh'   },
};

// Bodies with mass this large will dominate any simulation they join.
export const DOMINANT_THRESHOLD = 1e5;

// Display order for library groups.
export const GROUP_ORDER = [
  'Our Star',
  'Planets',
  'Dwarf Planets',
  'Moons',
  'Other Stars',
  'White Dwarfs',
  'Neutron Stars',
  'Pulsars',
  'Stellar Black Holes',
  'Intermediate Black Holes',
  'Supermassive Black Holes',
];

// Whether groups start collapsed in the picker.
export const GROUP_COLLAPSED_DEFAULT = {
  'Our Star': false,
  'Planets': false,
  'Dwarf Planets': true,
  'Moons': true,
  'Other Stars': false,
  'White Dwarfs': true,
  'Neutron Stars': true,
  'Pulsars': true,
  'Stellar Black Holes': false,
  'Intermediate Black Holes': true,
  'Supermassive Black Holes': false,
};

// ── The Catalog ─────────────────────────────────────────────────────────────
// Fields:
//   id                  unique string key
//   name                display name
//   type                see TYPE_META keys
//   group               display group (must be in GROUP_ORDER)
//   mass                solar masses
//   color               THREE hex int — diffuse / base color
//   emissive            THREE hex int — emission color (0x000000 = none)
//   emissiveIntensity   float (0 = none)
//   radiusOverride      optional float AU — bypasses cube-root formula
//   description         short blurb shown on hover / detail
//   tags                string[] for future filtering

export const CATALOG = [

  // ════════════════════════════════════════════════════════════
  //  OUR STAR
  // ════════════════════════════════════════════════════════════
  {
    id: 'sun', name: 'Sun', type: 'star', group: 'Our Star',
    mass: 1.0,
    color: 0xFFF4E0, emissive: 0xFFE060, emissiveIntensity: 2.5,
    description: 'G-type main-sequence star. 4.6 Gyr old, 1 AU from Earth.',
    tags: ['solar-system'],
  },

  // ════════════════════════════════════════════════════════════
  //  PLANETS
  // ════════════════════════════════════════════════════════════
  {
    id: 'mercury', name: 'Mercury', type: 'planet', group: 'Planets',
    mass: 1.6601e-7,
    color: 0xA09898, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Smallest planet. 88-day year, extreme temperature swings.',
    tags: ['solar-system', 'terrestrial'],
  },
  {
    id: 'venus', name: 'Venus', type: 'planet', group: 'Planets',
    mass: 2.4478e-6,
    color: 0xE8C46A, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Hottest planet (462 °C). Thick CO₂ atmosphere, retrograde spin.',
    tags: ['solar-system', 'terrestrial'],
  },
  {
    id: 'earth', name: 'Earth', type: 'planet', group: 'Planets',
    mass: 3.003e-6,
    color: 0x4CA3DD, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Our home. 1 AU from the Sun, 365.25-day orbital period.',
    tags: ['solar-system', 'terrestrial'],
  },
  {
    id: 'mars', name: 'Mars', type: 'planet', group: 'Planets',
    mass: 3.2271e-7,
    color: 0xE2714B, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Red Planet. Thin CO₂ atmosphere, Olympus Mons, Valles Marineris.',
    tags: ['solar-system', 'terrestrial'],
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'planet', group: 'Planets',
    mass: 9.5479e-4, radiusOverride: 0.20,
    color: 0xC88B3A, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Largest planet. 318× Earth mass. Great Red Spot storm.',
    tags: ['solar-system', 'giant'],
  },
  {
    id: 'saturn', name: 'Saturn', type: 'planet', group: 'Planets',
    mass: 2.8578e-4, radiusOverride: 0.17,
    color: 0xE8D5A3, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Gas giant with iconic ring system. Density < water.',
    tags: ['solar-system', 'giant'],
  },
  {
    id: 'uranus', name: 'Uranus', type: 'planet', group: 'Planets',
    mass: 4.366e-5, radiusOverride: 0.13,
    color: 0x7FCFCF, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Ice giant with 97.8° axial tilt. Rotates nearly on its side.',
    tags: ['solar-system', 'giant'],
  },
  {
    id: 'neptune', name: 'Neptune', type: 'planet', group: 'Planets',
    mass: 5.151e-5, radiusOverride: 0.12,
    color: 0x3F54BA, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Farthest planet. Winds up to 2,100 km/h. 165-year orbit.',
    tags: ['solar-system', 'giant'],
  },

  // ════════════════════════════════════════════════════════════
  //  DWARF PLANETS
  // ════════════════════════════════════════════════════════════
  {
    id: 'pluto', name: 'Pluto', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 6.581e-9,
    color: 0xC5B9AD, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Kuiper Belt object. Heart-shaped Tombaugh Regio nitrogen plain.',
    tags: ['solar-system', 'kuiper-belt'],
  },
  {
    id: 'eris', name: 'Eris', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 8.359e-9,
    color: 0xD0C8C0, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Most massive dwarf planet. Discovery triggered Pluto\'s reclassification.',
    tags: ['solar-system', 'scattered-disc'],
  },
  {
    id: 'ceres', name: 'Ceres', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 4.721e-10,
    color: 0x9E9888, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Largest asteroid belt object. Bright salt deposits in Occator crater.',
    tags: ['solar-system', 'asteroid-belt'],
  },
  {
    id: 'makemake', name: 'Makemake', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 2.77e-9,
    color: 0xC8B8A0, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Reddish Kuiper Belt dwarf planet. Named after Rapa Nui creator god.',
    tags: ['solar-system', 'kuiper-belt'],
  },
  {
    id: 'haumea', name: 'Haumea', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 2.18e-9,
    color: 0xE0D8D0, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Ellipsoidal shape from rapid 3.9-hour rotation. Has a ring.',
    tags: ['solar-system', 'kuiper-belt'],
  },
  {
    id: 'sedna', name: 'Sedna', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 3.2e-10,
    color: 0xFF9090, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Extreme trans-Neptunian object. 11,400-year orbit. Deep red color.',
    tags: ['solar-system', 'extreme-tno'],
  },
  {
    id: 'quaoar', name: 'Quaoar', type: 'dwarf-planet', group: 'Dwarf Planets',
    mass: 1.4e-9,
    color: 0xB8A898, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Has a ring outside its Roche limit, defying conventional ring theory.',
    tags: ['solar-system', 'kuiper-belt'],
  },

  // ════════════════════════════════════════════════════════════
  //  MOONS
  // ════════════════════════════════════════════════════════════
  {
    id: 'luna', name: 'Moon', type: 'moon', group: 'Moons',
    mass: 3.693e-8,
    color: 0xC8C8C8, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Earth\'s only natural satellite. Stabilises our axial tilt.',
    tags: ['solar-system', 'earth-moon'],
  },
  {
    id: 'io', name: 'Io', type: 'moon', group: 'Moons',
    mass: 4.494e-8,
    color: 0xE8D870, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Most volcanically active body in the solar system. Tidal heating from Jupiter.',
    tags: ['solar-system', 'galilean'],
  },
  {
    id: 'europa', name: 'Europa', type: 'moon', group: 'Moons',
    mass: 2.527e-8,
    color: 0xD0C0B0, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Subsurface ocean beneath icy crust. Top candidate for extraterrestrial life.',
    tags: ['solar-system', 'galilean'],
  },
  {
    id: 'ganymede', name: 'Ganymede', type: 'moon', group: 'Moons',
    mass: 7.804e-8,
    color: 0xB8A898, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Largest moon in the solar system. Bigger than Mercury. Has a magnetic field.',
    tags: ['solar-system', 'galilean'],
  },
  {
    id: 'callisto', name: 'Callisto', type: 'moon', group: 'Moons',
    mass: 5.668e-8,
    color: 0x887868, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Most heavily cratered object in the solar system. Possible subsurface ocean.',
    tags: ['solar-system', 'galilean'],
  },
  {
    id: 'titan', name: 'Titan', type: 'moon', group: 'Moons',
    mass: 6.753e-8,
    color: 0xE8A050, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Saturn\'s largest moon. Dense nitrogen atmosphere. Methane lakes.',
    tags: ['solar-system'],
  },
  {
    id: 'enceladus', name: 'Enceladus', type: 'moon', group: 'Moons',
    mass: 3.346e-11,
    color: 0xF0F0F8, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Geysers of water vapor from subsurface ocean. Highest albedo in solar system.',
    tags: ['solar-system'],
  },
  {
    id: 'triton', name: 'Triton', type: 'moon', group: 'Moons',
    mass: 1.069e-7,
    color: 0xE0D0C8, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Neptune\'s large retrograde moon. Likely a captured Kuiper Belt object.',
    tags: ['solar-system'],
  },
  {
    id: 'charon', name: 'Charon', type: 'moon', group: 'Moons',
    mass: 8.014e-10,
    color: 0xB8B0A8, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Pluto\'s largest moon. System is tidally locked — both face each other always.',
    tags: ['solar-system', 'kuiper-belt'],
  },
  {
    id: 'phobos', name: 'Phobos', type: 'moon', group: 'Moons',
    mass: 1.78e-15, radiusOverride: 0.03,
    color: 0x908888, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Inner Martian moon. Spiraling inward — will impact Mars in ~50 million years.',
    tags: ['solar-system'],
  },
  {
    id: 'deimos', name: 'Deimos', type: 'moon', group: 'Moons',
    mass: 2.47e-16, radiusOverride: 0.025,
    color: 0x908888, emissive: 0x000000, emissiveIntensity: 0,
    description: 'Outer Martian moon. Tiny and very slowly drifting away.',
    tags: ['solar-system'],
  },

  // ════════════════════════════════════════════════════════════
  //  OTHER STARS
  // ════════════════════════════════════════════════════════════
  {
    id: 'proxima-centauri', name: 'Proxima Centauri', type: 'star', group: 'Other Stars',
    mass: 0.1221,
    color: 0xFF3300, emissive: 0xFF2200, emissiveIntensity: 1.8,
    description: 'Closest star to the Sun (4.24 ly). Red dwarf. Has two confirmed exoplanets.',
    tags: ['nearby', 'red-dwarf'],
  },
  {
    id: 'alpha-cen-a', name: 'Alpha Cen A', type: 'star', group: 'Other Stars',
    mass: 1.1,
    color: 0xFFF4E0, emissive: 0xFFE060, emissiveIntensity: 2.2,
    description: 'G-type star, slightly larger than the Sun. Part of the nearest star system.',
    tags: ['nearby', 'alpha-centauri'],
  },
  {
    id: 'alpha-cen-b', name: 'Alpha Cen B', type: 'star', group: 'Other Stars',
    mass: 0.907,
    color: 0xFFD090, emissive: 0xFFB840, emissiveIntensity: 1.9,
    description: 'K-type orange star. Binary companion to Alpha Cen A.',
    tags: ['nearby', 'alpha-centauri'],
  },
  {
    id: 'barnards-star', name: "Barnard's Star", type: 'star', group: 'Other Stars',
    mass: 0.144,
    color: 0xFF4400, emissive: 0xFF3300, emissiveIntensity: 1.5,
    description: 'Second-closest star. Fastest proper motion of any known star.',
    tags: ['nearby', 'red-dwarf'],
  },
  {
    id: 'sirius-a', name: 'Sirius A', type: 'star', group: 'Other Stars',
    mass: 2.063,
    color: 0xD0E8FF, emissive: 0xB0D0FF, emissiveIntensity: 2.8,
    description: 'Brightest star in the night sky. A-type. Binary with Sirius B.',
    tags: ['a-type'],
  },
  {
    id: 'vega', name: 'Vega', type: 'star', group: 'Other Stars',
    mass: 2.135,
    color: 0xC8E0FF, emissive: 0xA8C8FF, emissiveIntensity: 2.6,
    description: 'Fifth-brightest star. A-type. Once and future north pole star.',
    tags: ['a-type'],
  },
  {
    id: 'arcturus', name: 'Arcturus', type: 'star', group: 'Other Stars',
    mass: 1.08,
    color: 0xFF8830, emissive: 0xFF6010, emissiveIntensity: 2.0,
    description: 'Brightest star in the northern sky. K-type red giant. 36 ly away.',
    tags: ['k-giant'],
  },
  {
    id: 'pollux', name: 'Pollux', type: 'star', group: 'Other Stars',
    mass: 1.91,
    color: 0xFFB060, emissive: 0xFF9030, emissiveIntensity: 2.0,
    description: 'K-type orange giant. Nearest giant star. Has a confirmed giant exoplanet.',
    tags: ['k-giant'],
  },
  {
    id: 'betelgeuse', name: 'Betelgeuse', type: 'star', group: 'Other Stars',
    mass: 11.6,
    color: 0xFF2200, emissive: 0xFF1000, emissiveIntensity: 3.0,
    description: 'M-type red supergiant. Will explode as a supernova, possibly within 100,000 years.',
    tags: ['supergiant', 'variable'],
  },
  {
    id: 'rigel', name: 'Rigel', type: 'star', group: 'Other Stars',
    mass: 21.0,
    color: 0xA0C4FF, emissive: 0x80A8FF, emissiveIntensity: 3.5,
    description: 'B-type blue supergiant. One of the most luminous stars visible to the naked eye.',
    tags: ['supergiant', 'b-type'],
  },
  {
    id: 'antares', name: 'Antares', type: 'star', group: 'Other Stars',
    mass: 12.4,
    color: 0xFF1800, emissive: 0xFF0800, emissiveIntensity: 3.0,
    description: 'M-type red supergiant. Heart of the Scorpius constellation. Supernova candidate.',
    tags: ['supergiant'],
  },
  {
    id: 'deneb', name: 'Deneb', type: 'star', group: 'Other Stars',
    mass: 19.0,
    color: 0xD8ECFF, emissive: 0xB8D4FF, emissiveIntensity: 3.2,
    description: 'A-type white supergiant. One of the most luminous stars known (~200,000 L☉).',
    tags: ['supergiant', 'a-type'],
  },
  {
    id: 'vy-cma', name: 'VY Canis Majoris', type: 'star', group: 'Other Stars',
    mass: 17.0,
    color: 0xFF4400, emissive: 0xFF2800, emissiveIntensity: 2.8,
    description: 'Extreme red hypergiant. Radius ~1,400 R☉. Losing mass rapidly.',
    tags: ['hypergiant'],
  },
  {
    id: 'eta-carinae', name: 'Eta Carinae', type: 'star', group: 'Other Stars',
    mass: 100.0,
    color: 0xFF9040, emissive: 0xFF7020, emissiveIntensity: 3.5,
    description: 'Luminous blue variable. ~100 M☉. May be a binary. Hypernova candidate.',
    tags: ['hypergiant', 'lbv'],
  },
  {
    id: 'r136a1', name: 'R136a1', type: 'star', group: 'Other Stars',
    mass: 196.0,
    color: 0x8888FF, emissive: 0x6666FF, emissiveIntensity: 4.0,
    description: 'Most massive star confirmed (~196 M☉). WNh Wolf-Rayet in Tarantula Nebula.',
    tags: ['hypergiant', 'most-massive'],
  },

  // ════════════════════════════════════════════════════════════
  //  WHITE DWARFS
  // ════════════════════════════════════════════════════════════
  {
    id: 'sirius-b', name: 'Sirius B', type: 'white-dwarf', group: 'White Dwarfs',
    mass: 1.018, radiusOverride: 0.032,
    color: 0xE8ECFF, emissive: 0xC8D4FF, emissiveIntensity: 1.2,
    description: 'Companion to Sirius A. First white dwarf discovered. Earth-sized but 1 M☉.',
    tags: ['compact'],
  },
  {
    id: 'procyon-b', name: 'Procyon B', type: 'white-dwarf', group: 'White Dwarfs',
    mass: 0.604, radiusOverride: 0.030,
    color: 0xE0E8FF, emissive: 0xC0CCFF, emissiveIntensity: 1.0,
    description: 'White dwarf companion to Procyon A. 8th-brightest star system.',
    tags: ['compact'],
  },
  {
    id: '40-eri-b', name: '40 Eridani B', type: 'white-dwarf', group: 'White Dwarfs',
    mass: 0.501, radiusOverride: 0.030,
    color: 0xD8E4FF, emissive: 0xB8C8FF, emissiveIntensity: 0.9,
    description: 'Closest white dwarf easily observable by telescope. Spock\'s home star system.',
    tags: ['compact', 'nearby'],
  },
  {
    id: 'van-maanens-star', name: "Van Maanen's Star", type: 'white-dwarf', group: 'White Dwarfs',
    mass: 0.68, radiusOverride: 0.028,
    color: 0xE4ECFF, emissive: 0xC4D0FF, emissiveIntensity: 0.9,
    description: 'Closest known solitary white dwarf. 14.1 ly away.',
    tags: ['compact', 'nearby'],
  },

  // ════════════════════════════════════════════════════════════
  //  NEUTRON STARS
  // ════════════════════════════════════════════════════════════
  {
    id: 'ns-generic', name: 'Neutron Star', type: 'neutron-star', group: 'Neutron Stars',
    mass: 1.4, radiusOverride: 0.025,
    color: 0xA0D8FF, emissive: 0x80C4FF, emissiveIntensity: 2.5,
    description: 'Generic ~1.4 M☉ neutron star. City-sized, but denser than an atomic nucleus.',
    tags: ['compact'],
  },
  {
    id: 'ns-j0030', name: 'PSR J0030+0451', type: 'neutron-star', group: 'Neutron Stars',
    mass: 1.34, radiusOverride: 0.025,
    color: 0x90D0FF, emissive: 0x70BCFF, emissiveIntensity: 2.4,
    description: 'Isolated millisecond pulsar. NICER mission mapped its X-ray hot spots.',
    tags: ['compact', 'millisecond'],
  },
  {
    id: 'ns-double', name: 'PSR J0737−3039A', type: 'neutron-star', group: 'Neutron Stars',
    mass: 1.338, radiusOverride: 0.025,
    color: 0x98D4FF, emissive: 0x78C0FF, emissiveIntensity: 2.4,
    description: 'Part of the only known double pulsar binary. Tests general relativity precisely.',
    tags: ['compact', 'binary'],
  },

  // ════════════════════════════════════════════════════════════
  //  PULSARS
  // ════════════════════════════════════════════════════════════
  {
    id: 'crab-pulsar', name: 'Crab Pulsar', type: 'pulsar', group: 'Pulsars',
    mass: 1.4, radiusOverride: 0.022,
    color: 0x00FFC8, emissive: 0x00FFC8, emissiveIntensity: 3.0,
    description: 'PSR B0531+21. Remnant of 1054 AD supernova. Pulses 30 times per second.',
    tags: ['compact', 'young'],
  },
  {
    id: 'vela-pulsar', name: 'Vela Pulsar', type: 'pulsar', group: 'Pulsars',
    mass: 1.32, radiusOverride: 0.022,
    color: 0x00F5C0, emissive: 0x00F5C0, emissiveIntensity: 2.8,
    description: 'PSR B0833-45. One of the brightest X-ray, gamma-ray, and optical pulsars.',
    tags: ['compact'],
  },
  {
    id: 'psr-b1919', name: 'PSR B1919+21', type: 'pulsar', group: 'Pulsars',
    mass: 1.4, radiusOverride: 0.022,
    color: 0x00EEBB, emissive: 0x00EEBB, emissiveIntensity: 2.6,
    description: 'First pulsar ever discovered, 1967. 1.337 s period. Thought to be LGM-1 briefly.',
    tags: ['compact', 'historical'],
  },
  {
    id: 'psr-j0437', name: 'PSR J0437−4715', type: 'pulsar', group: 'Pulsars',
    mass: 1.44, radiusOverride: 0.022,
    color: 0x00FFD0, emissive: 0x00FFD0, emissiveIntensity: 3.0,
    description: 'Millisecond pulsar (5.76 ms). Brightest and closest ms pulsar. Nearby at 510 ly.',
    tags: ['compact', 'millisecond'],
  },
  {
    id: 'hulse-taylor', name: 'Hulse-Taylor Pulsar', type: 'pulsar', group: 'Pulsars',
    mass: 1.441, radiusOverride: 0.022,
    color: 0x00FAC8, emissive: 0x00FAC8, emissiveIntensity: 2.8,
    description: 'PSR B1913+16. Binary pulsar. First indirect evidence for gravitational waves. Nobel 1993.',
    tags: ['compact', 'historical', 'binary'],
  },
  {
    id: 'psr-b1257', name: 'PSR B1257+12', type: 'pulsar', group: 'Pulsars',
    mass: 1.4, radiusOverride: 0.022,
    color: 0x00F8C5, emissive: 0x00F8C5, emissiveIntensity: 2.7,
    description: 'Has three confirmed planets — the first exoplanets ever discovered (1992).',
    tags: ['compact', 'exoplanets'],
  },

  // ════════════════════════════════════════════════════════════
  //  STELLAR BLACK HOLES
  //  Visual: dark sphere + orange accretion-disk emissive glow.
  //  physics mass = real mass (≤ 142 M☉ — safe for the integrator).
  // ════════════════════════════════════════════════════════════
  {
    id: 'cygnus-x1', name: 'Cygnus X-1', type: 'stellar-bh', group: 'Stellar Black Holes',
    mass: 21.0, radiusOverride: 0.07,
    color: 0x000000, emissive: 0xFF7700, emissiveIntensity: 2.5,
    description: 'First confirmed black hole (1972). ~21 M☉. Active X-ray binary with HDE 226868.',
    tags: ['compact', 'historical', 'x-ray-binary'],
  },
  {
    id: 'v404-cygni', name: 'V404 Cygni', type: 'stellar-bh', group: 'Stellar Black Holes',
    mass: 9.0, radiusOverride: 0.065,
    color: 0x000000, emissive: 0xFF7700, emissiveIntensity: 2.3,
    description: '~9 M☉ black hole. Dramatic outbursts every ~25 years. Last in 2015.',
    tags: ['compact', 'x-ray-binary', 'transient'],
  },
  {
    id: 'grs-1915', name: 'GRS 1915+105', type: 'stellar-bh', group: 'Stellar Black Holes',
    mass: 12.4, radiusOverride: 0.066,
    color: 0x000000, emissive: 0xFF7700, emissiveIntensity: 2.4,
    description: '~12.4 M☉. Microquasar with relativistic jets. First superluminal source in Milky Way.',
    tags: ['compact', 'x-ray-binary', 'microquasar'],
  },
  {
    id: 'gw150914', name: 'GW150914 Remnant', type: 'stellar-bh', group: 'Stellar Black Holes',
    mass: 62.0, radiusOverride: 0.08,
    color: 0x000000, emissive: 0xFF6600, emissiveIntensity: 2.6,
    description: '~62 M☉. Merger remnant of the first LIGO gravitational wave detection, 2015.',
    tags: ['compact', 'ligo', 'merger-remnant'],
  },
  {
    id: 'gw190521', name: 'GW190521 Remnant', type: 'stellar-bh', group: 'Stellar Black Holes',
    mass: 142.0, radiusOverride: 0.09,
    color: 0x000000, emissive: 0xFF6600, emissiveIntensity: 2.8,
    description: '~142 M☉. First confirmed IMBH formed by gravitational wave merger. LIGO/Virgo 2019.',
    tags: ['compact', 'ligo', 'imbh-candidate'],
  },

  // ════════════════════════════════════════════════════════════
  //  INTERMEDIATE MASS BLACK HOLES
  //  Physics mass capped in Body constructor (see nbody.js).
  // ════════════════════════════════════════════════════════════
  {
    id: 'hlx1', name: 'ESO 243-49 HLX-1', type: 'imbh', group: 'Intermediate Black Holes',
    mass: 2000, radiusOverride: 0.10,
    color: 0x000000, emissive: 0xFF5500, emissiveIntensity: 3.0,
    description: 'Strongest IMBH candidate, ~2000 M☉. Hyperluminous X-ray source in ESO 243-49.',
    tags: ['compact'],
  },
  {
    id: 'omega-cen-bh', name: 'Ω Cen Central BH', type: 'imbh', group: 'Intermediate Black Holes',
    mass: 8200, radiusOverride: 0.11,
    color: 0x000000, emissive: 0xFF5500, emissiveIntensity: 3.0,
    description: '~8,200 M☉ candidate IMBH in Omega Centauri globular cluster core.',
    tags: ['compact'],
  },

  // ════════════════════════════════════════════════════════════
  //  SUPERMASSIVE BLACK HOLES
  //  Physics mass capped in Body constructor (see nbody.js).
  //  Fabric wells use vizMass (uncapped) so the well is dramatic.
  // ════════════════════════════════════════════════════════════
  {
    id: 'sgr-a', name: 'Sagittarius A*', type: 'smbh', group: 'Supermassive Black Holes',
    mass: 4.1e6, radiusOverride: 0.13,
    color: 0x000000, emissive: 0xFF4400, emissiveIntensity: 3.2,
    description: '4.1 million M☉. The Milky Way\'s central black hole. Imaged by EHT in 2022.',
    tags: ['compact', 'galactic-center', 'imaged'],
  },
  {
    id: 'm87-star', name: 'M87* (Pōwehi)', type: 'smbh', group: 'Supermassive Black Holes',
    mass: 6.5e9, radiusOverride: 0.15,
    color: 0x000000, emissive: 0xFF4400, emissiveIntensity: 3.5,
    description: '6.5 billion M☉. First black hole ever imaged, 2019. Relativistic jet 5,000 ly long.',
    tags: ['compact', 'imaged', 'jet'],
  },
  {
    id: 'ngc1277', name: 'NGC 1277', type: 'smbh', group: 'Supermassive Black Holes',
    mass: 1.7e10, radiusOverride: 0.16,
    color: 0x000000, emissive: 0xFF4400, emissiveIntensity: 3.5,
    description: '17 billion M☉. Surprisingly massive for its host galaxy. In Perseus cluster.',
    tags: ['compact', 'ultramassive'],
  },
  {
    id: 'holm15a', name: 'Holm 15A*', type: 'smbh', group: 'Supermassive Black Holes',
    mass: 4e10, radiusOverride: 0.17,
    color: 0x000000, emissive: 0xFF4400, emissiveIntensity: 3.8,
    description: '40 billion M☉. Among the most massive directly measured black holes.',
    tags: ['compact', 'ultramassive'],
  },
  {
    id: 'ton618', name: 'TON 618', type: 'smbh', group: 'Supermassive Black Holes',
    mass: 6.6e10, radiusOverride: 0.18,
    color: 0x000000, emissive: 0xFFAA00, emissiveIntensity: 4.5,
    description: '66 billion M☉. One of the most massive known. Ultramassive quasar, 10.4 Gly away.',
    tags: ['compact', 'ultramassive', 'quasar'],
  },
];

// ── Lookup helpers ──────────────────────────────────────────────────────────
export const CATALOG_MAP = Object.fromEntries(CATALOG.map(e => [e.id, e]));

export function getById(id) { return CATALOG_MAP[id]; }

export function getByGroup(group) { return CATALOG.filter(e => e.group === group); }

export function search(query) {
  const q = query.toLowerCase();
  return CATALOG.filter(e =>
    e.name.toLowerCase().includes(q) ||
    e.description.toLowerCase().includes(q) ||
    (e.tags ?? []).some(t => t.includes(q))
  );
}
