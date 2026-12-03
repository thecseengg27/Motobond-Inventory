export const TAPE_CATEGORIES = [
  {
    name: 'VHB Acrylic',
    code: 'VHB',
    thicknessRange: '500 – 1,600 µm',
    tempRange: '-40°C to +150°C',
    summary: 'Viscoelastic closed-cell acrylic foam cores replacing rivets and spot welds in exterior body trims.',
    applications: ['Body side mouldings', 'Spoiler & roof rail bonding', 'Illuminated sill plates'],
  },
  {
    name: 'Double-Sided Foam',
    code: 'DSF',
    thicknessRange: '800 – 2,000 µm',
    tempRange: '-30°C to +110°C',
    summary: 'Conformable PE and PU foam carriers engineered for gap-filling on contoured plastics and painted steel.',
    applications: ['Emblem & nameplate mounting', 'Mirror housing pads', 'Interior dashboard trim'],
  },
  {
    name: 'Vinyl Branding',
    code: 'VNL',
    thicknessRange: '75 – 125 µm',
    tempRange: '-35°C to +105°C',
    summary: 'UV-stabilised cast & polymeric vinyl films for OEM exterior graphics, blackout pillars, and model decals.',
    applications: ['B-pillar blackout films', 'OEM racing & trim stripes', 'Two-wheeler tank graphics'],
  },
  {
    name: 'Reflective',
    code: 'RFL',
    thicknessRange: '220 – 450 µm',
    tempRange: '-30°C to +90°C',
    summary: 'Microprismatic and glass-bead retroreflective conspicuity tapes compliant with commercial fleet safety norms.',
    applications: ['AIS-090 truck contour marking', 'Emergency vehicle chevrons', 'Trailer safety strips'],
  },
  {
    name: 'Masking',
    code: 'MSK',
    thicknessRange: '130 – 175 µm',
    tempRange: 'Up to +160°C (60 min)',
    summary: 'Crepe and flatback automotive paint-shop masking tapes with clean removal and zero adhesive transfer.',
    applications: ['Two-tone OEM paint booths', 'E-coat & primer masking', 'Powder-coat trim protection'],
  },
  {
    name: 'Kapton / Polyimide',
    code: 'KPT',
    thicknessRange: '50 – 90 µm',
    tempRange: '-70°C to +260°C',
    summary: 'High-dielectric polyimide film with silicone adhesive for EV battery packs and power electronics.',
    applications: ['EV cell & busbar insulation', 'PCB wave-solder masking', 'Traction inverter coils'],
  },
  {
    name: 'Aluminium Foil',
    code: 'ALF',
    thicknessRange: '60 – 120 µm',
    tempRange: '-40°C to +200°C',
    summary: 'Dead-soft aluminium foil backing providing radiant heat reflection and EMI/RFI shielding.',
    applications: ['Under-hood firewall heat shield', 'Exhaust tunnel vapour barrier', 'HVAC duct sealing'],
  },
  {
    name: 'Cloth & Harness',
    code: 'CLT',
    thicknessRange: '250 – 450 µm',
    tempRange: '-40°C to +150°C',
    summary: 'PET fleece and woven cloth tapes designed for noise damping and abrasion protection on wiring looms.',
    applications: ['Cabin wire harness bundling', 'Engine bay loom abrasion wrap', 'Anti-rattle harness routing'],
  },
  {
    name: 'PET',
    code: 'PET',
    thicknessRange: '50 – 200 µm',
    tempRange: '-40°C to +150°C',
    summary: 'Dimensionally stable polyester film tapes with high shear resistance for precision bonding and splicing.',
    applications: ['Instrument cluster assembly', 'Battery cell tabbing', 'High-speed web splicing'],
  },
  {
    name: 'Transfer Tape',
    code: 'TRF',
    thicknessRange: '50 – 130 µm',
    tempRange: '-40°C to +175°C',
    summary: 'Unsupported acrylic adhesive transfer films for ultra-thin laminations on LSE plastics and foams.',
    applications: ['Acoustic foam lamination', 'Membrane switch mounting', 'Facia & bezel bonding'],
  },
  {
    name: 'Gasket & Sealing',
    code: 'GSK',
    thicknessRange: '1,000 – 2,000 µm',
    tempRange: '-35°C to +120°C',
    summary: 'Closed-cell EPDM and neoprene sealing tapes blocking dust, moisture, and NVH ingress.',
    applications: ['Headlamp perimeter sealing', 'Door module water barrier', 'HVAC housing gaskets'],
  },
  {
    name: 'Protective Film',
    code: 'PRF',
    thicknessRange: '50 – 100 µm',
    tempRange: 'Up to +80°C',
    summary: 'Low-tack temporary surface protection films preventing transit scratches on glossy automotive trim.',
    applications: ['Piano-black trim transit guard', 'Chrome grille protection', 'Display & cluster lens mask'],
  },
];

export const INDUSTRIES = [
  {
    title: 'Tier 1 OEM Interior & Exterior Trim',
    description:
      'High-bond acrylic foam, emblem mounting, and NVH damping tapes engineered for low-surface-energy (LSE) TPO, ABS, and polycarbonate substrates.',
    highlights: ['Bumper & cladding trims', 'Cockpit & console garnishes', 'Zero-rattle acoustic pads'],
  },
  {
    title: 'Automotive Branding, Decals & Graphics',
    description:
      'Precision-slit cast vinyls, blackout pillar films, and transfer tapes supporting rapid OEM badging and two-wheeler graphic lines.',
    highlights: ['B-pillar & C-pillar blackouts', 'OEM monogram & emblem kits', '2W tank & fairing graphics'],
  },
  {
    title: 'EV Battery, Powertrain & Wire Harness',
    description:
      'Dielectric Kapton polyimide, flame-retardant PET, and PET fleece harness tapes supporting high-voltage EV architectures.',
    highlights: ['Cell & busbar insulation', 'Thermal runaway barriers', 'Abrasion-proof wiring looms'],
  },
  {
    title: 'Tier 2 Paint Shops & Commercial Fleets',
    description:
      'High-bake masking systems up to 160°C alongside AIS-090 retroreflective tapes and anti-slip step treads for commercial vehicles.',
    highlights: ['Clean-release paint masking', 'AIS-090 fleet conspicuity', 'Bus & trailer step treads'],
  },
];

export const CAPABILITIES = [
  {
    title: '200+ Active OEM Tape SKUs',
    metric: '14 Categories',
    detail: 'Deep multi-brand inventory across VHB, foam, vinyl, polyimide, foil, and harness systems.',
  },
  {
    title: 'Precision Cut-to-Length & Slitting',
    metric: '±0.5 m Accuracy',
    detail: 'Rolls slit and cut to exact job-order metres; remaining lengths return to shelf with serialized tracking.',
  },
  {
    title: 'Multi-Vendor Supply Resilience',
    metric: '12+ Qualified Partners',
    detail: 'Dual-sourcing across vetted industrial polymer coaters ensures uninterrupted Tier 1 line supply.',
  },
  {
    title: 'Full Roll-Level Traceability',
    metric: '100% Audit Ledger',
    detail: 'Every physical roll carries a unique ID linked to vendor invoice, cost/m, and every cut event.',
  },
];
