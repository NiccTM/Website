// ─── Identity ─────────────────────────────────────────────────────────────────
export const profile = {
  name: 'Nic Piraino',
  tagline: 'Electrical Engineering Student & Vinyl Collector',
  location: 'Kelowna, BC',
  academics: {
    institution: 'UBCO',
    program: 'Electrical Engineering',
    teams: ['Okanagan Rover Craft (UBCO)', 'CIRC Competitor'],
  },
  github: 'https://github.com/NiccTM',
  interests: [
    'Vinyl collecting: jazz, pop, rock, R&B, rap, trap',
    'High-fidelity audio',
    'VR hardware',
    'Custom PC builds',
  ],
}

// Shared by the home About teaser and the full /about page, so the two cannot
// drift apart. Anything here has to be supportable -- no invented dates or titles.
export const bio = {
  // Internship ran summer terms 2024-2026 and ended Aug 29 2026 -- role/employer
  // now describe PAST work (used in the "Previously" fact), not current status.
  role:          'Hardware Engineering Intern',
  employer:      'Measurements International Ltd.',
  employerYears: '2024, 2025, 2026',
  seeking:       'Seeking a hardware / PCB design internship, winter or summer 2027',
  heroLine:      'Electrical Engineering, UBC Okanagan · Precision analog and PCB design',
  program:       'BASc Electrical Engineering + Master of Management',
  school:        'UBC Okanagan',
  expected:      'April 2029',
  affiliation:   'Engineers & Geoscientists BC, since 2023',
}

// ─── Hardware Specs ───────────────────────────────────────────────────────────
export const hardware = {
  pc: {
    label: 'Main Rig',
    specs: [
      { key: 'CPU',    value: 'Ryzen 7 9800X3D' },
      { key: 'GPU',    value: 'Zotac RTX 3090 (2x 8-pin)' },
      { key: 'RAM',    value: '32GB DDR5 6000MHz CL30' },
      { key: 'Cooling',value: '360mm AIO' },
    ],
  },
  vr: {
    label: 'VR Setup',
    headsets: ['Meta Quest Pro', 'Oculus Rift S'],
  },
}

// ─── Audio Signal Chains (React Flow -- per room) ─────────────────────────────
export const audioChain = {
  rooms: [
    // ── House Master ──────────────────────────────────────────────────────────
    {
      id: 'house-master',
      label: 'House Master',
      nodes: [
        {
          id: 'hm-beosound',
          label: 'B&O Beosound 4',
          type: 'streamer',
          room: 'House Master',
          specs: {
            Type: 'All-in-one CD/FM/DAB/SD music system',
            Brand: 'Bang & Olufsen',
            Year: '2005–2012',
            Sources: 'CD, FM (99 presets), DAB, SD/MMC (MP3 & WMA)',
            'Freq Response': '20Hz – 20kHz (CD)',
            Connections: 'Power Link out, AUX in/out, Master Link, 3.5mm headphone',
            Power: '25W typical',
          },
          position: { x: 0, y: 0 },
        },
        {
          id: 'hm-beocord',
          label: 'B&O Beocord 5500',
          type: 'tape',
          room: 'House Master',
          specs: {
            Type: 'Auto-reverse cassette deck',
            Brand: 'Bang & Olufsen',
            Year: '1987–1989',
            Heads: '2-head (Sendust, auto-reverse)',
            'Tape Types': 'Type I / CrO₂ / Metal (auto-switch)',
            'Freq Response': '30Hz – 18kHz ±3dB (Chrome)',
            'SNR': '>74dB (Dolby C)',
            'Wow & Flutter': '<±0.15%',
            'Noise Reduction': 'Dolby B & C + HX PRO',
          },
          position: { x: 0, y: 110 },
        },
        {
          id: 'hm-amp',
          label: 'Audiolab 8200A',
          type: 'amp',
          room: 'House Master',
          specs: {
            Power: '60W @ 8Ω / 95W @ 4Ω',
            'Freq Response': '1Hz – 65kHz (±0.5dB)',
            THD: '0.07%',
            SNR: '80dB',
            Inputs: '6× RCA unbalanced',
            'Volume Control': 'ALPS motorised rotary',
            Circuit: 'Fully discrete, J-FET input, bipolar output',
            Year: '2010–2013',
          },
          position: { x: 300, y: 55 },
        },
        {
          id: 'hm-speakers',
          label: 'Martin Logan Motion 15i',
          type: 'output',
          room: 'House Master',
          specs: {
            Type: '2-way bass-reflex bookshelf',
            Tweeter: 'Folded Motion® XT (5.25"×1.75" diaphragm)',
            Woofer: '5.25" aluminum cone',
            Crossover: '2,700Hz',
            'Freq Response': '60Hz – 25kHz ±3dB',
            Sensitivity: '92dB / 2.83V / 1m',
            Impedance: '5Ω nominal',
            'Power Handling': '20–200W',
          },
          position: { x: 580, y: 0 },
        },
        {
          id: 'hm-sub',
          label: 'Martin Logan Dynamo 300',
          type: 'sub',
          room: 'House Master',
          specs: {
            Type: 'Powered ported subwoofer',
            Driver: '8" high-excursion polypropylene cone',
            Power: '75W RMS / 150W peak',
            'Freq Response': '32Hz – 150Hz ±3dB',
            'Low-Pass Filter': '45–150Hz variable',
            Inputs: 'Stereo RCA, LFE RCA, speaker-level',
          },
          position: { x: 580, y: 110 },
        },
        {
          id: 'hm-headphones',
          label: 'Sony MDR-Z7Mk2',
          type: 'output',
          room: 'House Master',
          specs: {
            Type: 'Closed-back over-ear dynamic',
            Driver: '70mm LCP dome (CCAW voice coil)',
            Impedance: '56Ω',
            Sensitivity: '98dB/mW',
            'Freq Response': '4Hz – 100kHz (Hi-Res)',
            Cable: '3m standard + 1.2m 4.4mm balanced',
            Weight: '340g',
            Year: '2018',
          },
          position: { x: 580, y: 210 },
        },
      ],
      edges: [
        { id: 'hm-e1', source: 'hm-beosound', target: 'hm-amp' },
        { id: 'hm-e2', source: 'hm-beocord',  target: 'hm-amp' },
        { id: 'hm-e3', source: 'hm-amp',       target: 'hm-speakers' },
        { id: 'hm-e4', source: 'hm-amp',       target: 'hm-sub' },
        { id: 'hm-e5', source: 'hm-amp',       target: 'hm-headphones' },
      ],
    },

    // ── Bedroom ───────────────────────────────────────────────────────────────
    {
      id: 'bedroom',
      label: 'Bedroom',
      nodes: [
        {
          id: 'bd-turntable',
          label: 'Rega Planar 2',
          type: 'source',
          room: 'Bedroom',
          specs: {
            Type: '2-speed manual belt-drive',
            Year: '2016–present',
            Cartridge: 'AT-VM95ML (Microlinear nude stylus)',
            Tonearm: 'RB220 (hand-assembled, ultra-low friction)',
            Platter: '10mm float glass (Optiwhite)',
            Motor: '24V twin-phase AC synchronous',
            Speeds: '33⅓ / 45 rpm',
            'Wow & Flutter': '0.02–0.03%',
          },
          position: { x: 0, y: 0 },
        },
        {
          id: 'bd-cd',
          label: 'Creek CD43 Mk2',
          type: 'cd',
          room: 'Bedroom',
          specs: {
            Type: 'Single-disc CD player',
            DAC: '24-bit Delta Sigma, 128× oversampling',
            'Line Output': '2.2V RCA',
            'Digital Output': 'Coaxial S/PDIF',
            SNR: '96dB',
            THD: '0.01%',
            'Dynamic Range': '100dB',
            'Freq Response': '1Hz – 20kHz',
          },
          position: { x: 0, y: 110 },
        },
        {
          id: 'bd-luxman',
          label: 'Luxman K-205',
          type: 'tape',
          room: 'Bedroom',
          specs: {
            Type: 'Single cassette deck',
            Year: '1984–1988',
            Heads: '2-head (record/play + erase)',
            'Tape Types': 'Type I / CrO₂ / Metal',
            'Freq Response': '25Hz – 19kHz (Metal)',
            SNR: '70dB (Dolby C)',
            'Wow & Flutter': '0.06% WRMS',
            'Noise Reduction': 'Dolby B & C',
          },
          position: { x: 0, y: 220 },
        },
        {
          id: 'bd-phono',
          label: 'Rega Fono Mini A2D',
          type: 'preamp',
          room: 'Bedroom',
          specs: {
            Type: 'MM phono preamp + USB A/D',
            'Input Loading': '47kΩ + 100pF',
            'Input Sensitivity': '5mV for 500mV output',
            SNR: '78dBA',
            'USB Output': '16-bit / 44.1kHz',
            'Output Impedance': '100Ω',
            Origin: 'UK assembled',
          },
          position: { x: 260, y: 0 },
        },
        {
          id: 'bd-amp',
          label: 'NAD D 3020 V2',
          type: 'amp',
          room: 'Bedroom',
          specs: {
            Power: '30W @ 8Ω / 40W @ 4Ω',
            'Freq Response': '±0.2dB (20Hz – 20kHz)',
            THD: '<0.01%',
            SNR: '>106dB (A-weighted)',
            DAC: '24-bit / 192kHz',
            Inputs: 'Bluetooth aptX, Optical, Coaxial, AUX, MM Phono',
            Outputs: 'Sub pre-out, headphone 3.5mm, preamp out',
            Year: '2018',
          },
          position: { x: 520, y: 90 },
        },
        {
          id: 'bd-speakers',
          label: 'KEF Q350',
          type: 'output',
          room: 'Bedroom',
          specs: {
            Type: '2-way bass-reflex bookshelf',
            Driver: 'Uni-Q · 1" vented Al dome + 6.5" Al cone',
            Crossover: '2,500Hz',
            'Freq Response': '63Hz – 28kHz ±3dB',
            Sensitivity: '87dB / 2.83V / 1m',
            Impedance: '8Ω nominal / 3.7Ω min',
            'Max SPL': '110dB',
            'Power Handling': '15–120W',
          },
          position: { x: 780, y: 40 },
        },
        {
          id: 'bd-sub',
          label: 'SVS 3000 Micro',
          type: 'sub',
          room: 'Bedroom',
          specs: {
            Type: 'Sealed dual-opposed active subwoofer',
            Drivers: '2× 8" aluminum cone (force-cancelling)',
            Amplifier: 'Sledge STA-800D2 · 800W RMS / 2,500W peak',
            DSP: '50MHz / 56-bit precision, 3-band parametric EQ',
            'Freq Response': '23Hz – 240Hz ±3dB',
            App: 'iOS / Android / Alexa control',
            Year: '2021',
          },
          position: { x: 780, y: 150 },
        },
      ],
      edges: [
        { id: 'bd-e1', source: 'bd-turntable', target: 'bd-phono' },
        { id: 'bd-e2', source: 'bd-phono',     target: 'bd-amp' },
        { id: 'bd-e3', source: 'bd-cd',         target: 'bd-amp' },
        { id: 'bd-e4', source: 'bd-luxman',     target: 'bd-amp' },
        { id: 'bd-e5', source: 'bd-amp',        target: 'bd-speakers' },
        { id: 'bd-e6', source: 'bd-amp',        target: 'bd-sub' },
      ],
    },

    // ── Upstairs ──────────────────────────────────────────────────────────────
    {
      id: 'upstairs',
      label: 'Upstairs',
      nodes: [
        {
          id: 'up-turntable',
          label: 'AT-LP120-USB',
          type: 'source',
          room: 'Upstairs',
          specs: {
            Type: 'Direct-drive manual turntable',
            Speeds: '33⅓ / 45 / 78 rpm',
            'Pitch Control': '±10% or ±20% slider, quartz pitch lock',
            Direction: 'Forward & reverse',
            'Wow & Flutter': '<0.2% WRMS',
            Cartridge: 'AT95E Dual Magnet (factory fitted)',
            'Built-in Preamp': 'Yes (switchable PHONO / LINE)',
            Output: 'RCA + USB Type-B',
          },
          position: { x: 0, y: 60 },
        },
        {
          id: 'up-receiver',
          label: 'Pioneer VSX-831',
          type: 'amp',
          room: 'Upstairs',
          specs: {
            Type: '5.2-channel AV receiver',
            Power: '80W × 5 @ 8Ω (FTC)',
            THD: '0.08%',
            SNR: '106dB (IHF-A)',
            DAC: 'AKM AK4458 · 384kHz / 32-bit',
            'Hi-Res': 'FLAC/WAV/AIFF up to 192kHz/24-bit, DSD 5.6MHz',
            HDMI: '6 in / 1 out · 4K/60p, HDR10, Dolby Vision',
            Wireless: 'Wi-Fi 802.11a/b/g/n dual-band, Bluetooth 4.1, AirPlay',
            'Room Correction': 'MCACC',
            Year: '2017',
          },
          position: { x: 280, y: 60 },
        },
        {
          id: 'up-speakers',
          label: 'Ruark Epilogue 2',
          type: 'output',
          room: 'Upstairs',
          specs: {
            Type: '2-way bass-reflex bookshelf',
            Origin: 'UK',
            Tweeter: '19mm fabric dome, ferrofluid cooled',
            Woofer: '140mm treated pulp fibre cone',
            Crossover: '4,000Hz',
            'Freq Response': '55Hz – 20kHz ±3dB',
            Impedance: '8Ω',
            Sensitivity: '87dB/W/m',
            'Power Handling': '20–100W',
          },
          position: { x: 560, y: 0 },
        },
        {
          id: 'up-sub',
          label: 'Polk 12" Sub',
          type: 'sub',
          room: 'Upstairs',
          specs: {
            Type: 'Powered ported subwoofer',
            Driver: '12" Dynamic Balance composite cone',
            Power: '100W RMS',
            'Freq Response': '35Hz – 160Hz',
            'Low-Pass Filter': '80–160Hz variable',
            Phase: '0° / 180°',
            Inputs: 'RCA line-level, speaker-level',
          },
          position: { x: 560, y: 120 },
        },
      ],
      edges: [
        { id: 'up-e1', source: 'up-turntable', target: 'up-receiver' },
        { id: 'up-e2', source: 'up-receiver',  target: 'up-speakers' },
        { id: 'up-e3', source: 'up-receiver',  target: 'up-sub' },
      ],
    },
  ],
}

// ─── System Architecture -- Feeble Presence (React Flow) ──────────────────────
export const feeblePresenceArch = {
  nodes: [
    {
      id: 'mm',
      label: 'MediaMonkey 5',
      type: 'app',
      specs: { Role: 'Media Player', Interface: 'COM/SDK Hooks', OS: 'Windows' },
      position: { x: 0, y: 60 },
    },
    {
      id: 'plugin',
      label: 'Feeble Presence Plugin',
      type: 'plugin',
      specs: { Language: 'Python', Polling: '5 s default, configurable', Data: 'Track, Artist, Album, Progress' },
      position: { x: 280, y: 60 },
    },
    {
      id: 'rpc',
      label: 'Discord IPC',
      type: 'ipc',
      specs: { Protocol: 'Local Named Pipe', Library: 'pypresence' },
      position: { x: 560, y: 0 },
    },
    {
      id: 'discord',
      label: 'Discord Client',
      type: 'output',
      specs: { Display: 'Rich Presence Card', Fields: 'State, Details, Timestamps, Cover Art' },
      position: { x: 840, y: 0 },
    },
  ],
  edges: [
    { id: 'e1', source: 'mm',     target: 'plugin' },
    { id: 'e2', source: 'plugin', target: 'rpc' },
    { id: 'e3', source: 'rpc',    target: 'discord' },
  ],
}

// ─── Projects ─────────────────────────────────────────────────────────────────
// category: 'competitive' | 'practice' | 'audio' | 'software'
export const projects = [
  // ── Competitive Design ────────────────────────────────────────────────────
  {
    id: 'unbox',
    category: 'competitive',
    title: 'UnBox: Sustainable Smart Packaging',
    course: 'APSC 169',
    description:
      'Reusable, impact-resistant PLA packaging for electronics, compostable at end of life, shaped as an elongated rhombic dodecahedron with an NFC tag in place of a shipping label.',
    tags: ['3D Printing', 'PLA', 'NFC', 'Circular Design', 'Structural Analysis'],
    github: null,
    awards: [
      { id: 'unbox-impact-gold',   label: '1st Place · Project Impact', tier: 'gold'   },
      { id: 'unbox-design-bronze', label: '3rd Place · Project Design', tier: 'bronze' },
    ],
    expandedDetails: {
      extendedDescription:
        'Packaging for shipping electronics, meant to go back and be used again rather than thrown away, and composted at the end of its life. The shell is PLA, printed as an elongated rhombic dodecahedron because that shape tiles without gaps, so boxes pack against each other in transit instead of shipping air. In the team\'s crush testing the full-scale box took more than 680 N of vertical force without permanent deformation; an earlier, smaller PLA model held more than 60 kg stacked on top before its seams began to bend. Printed edge clips hold it shut, so it needs no tape.\n\nThe shipping label is a passive NFC tag rather than paper. Return address, recipient, tracking number and routing are written to the tag and can be read or rewritten from a phone, which is what lets the same box be readdressed for its next trip instead of relabelled.',
      technicalSpecs: [
        { label: 'Material',           value: 'Polylactic Acid (PLA)' },
        { label: 'Geometry',           value: 'Elongated Rhombic Dodecahedron' },
        { label: 'Data integration',   value: 'Passive NFC Tag · NXP NTAG® 215 · 504 bytes user memory' },
        { label: 'Load capacity',      value: '> 680 N vertical crush force without permanent deformation (full-scale box, team test)' },
        { label: 'Stacking test',      value: '> 60 kg on the earlier PLA model before its seams began to bend' },
        { label: 'Circularity',        value: 'PLA mono-material, compostable at end of life (industrial composting) · 100–115 shipping cycles assumed in the life-cycle analysis, not tested' },
        { label: 'Closure mechanism',  value: 'Integrated 3D-printed edge clips' },
        { label: 'Date',               value: 'Sep 2023 – Dec 2023' },
        { label: 'Course',             value: 'APSC 169' },
      ],
      links: [],
    },
  },
  {
    id: 'firesense',
    category: 'competitive',
    title: 'FireSense: Wildfire Detection',
    course: 'APSC 171',
    description:
      'A design study for early warning of remote wildfires. Gas, thermal and wind sensors have to agree before it raises an alarm, which is meant to keep false positives down.',
    tags: ['Systems Design', 'Sensor Fusion', 'Embedded Systems', 'Satellite Comms', 'Technical Writing'],
    github: null,
    awards: [
      { id: 'firesense-design-bronze', label: '3rd Place · Project Design', tier: 'bronze' },
    ],
    expandedDetails: {
      extendedDescription:
        'An early-warning design for wildfires in places nobody is watching. A Bosch BME688 reads VOCs and CO, an IR imager reads heat, and an anemometer reads wind. None of them can raise an alarm alone: they have to agree first, because what fools one usually does not fool the other two. Sun glare looks like fire to the thermal channel and to nothing else; a prescribed burn is real heat and real gas, but somebody scheduled it.\n\nThere is no terrestrial network where this would be deployed, so the primary backhaul is a satellite uplink.\n\nIt was a design study rather than a built unit. The deliverables were a systems architecture diagram and the component selection rationale, argued from spectral sensitivity and from what a BME688 can actually be trained to classify.',
      technicalSpecs: [
        { label: 'Gas sensor',   value: 'Bosch BME688 · VOC / CO detection + gas classification' },
        { label: 'Deliverables', value: 'Systems architecture diagram + component selection rationale' },
        { label: 'Course',       value: 'APSC 171' },
      ],
      links: [],
    },
  },
  {
    id: 'delorean-apsc171',
    category: 'competitive',
    title: 'DMC DeLorean Assembly',
    course: 'APSC 171',
    role: 'Mechanical Team',
    description:
      'A SolidWorks recreation of the Back to the Future DeLorean: over 200 unique parts, a full V6 engine assembly, and an animated exploded view.',
    tags: ['SolidWorks', 'SolidWorks Visualize', 'CAD', 'V6 Engine', 'Research'],
    github: null,
    awards: [
      { id: 'delorean-finalist-cyan', label: 'Top 14 Finalist · Design Competition', tier: 'cyan' },
    ],
    expandedDetails: {
      extendedDescription:
        'A SolidWorks multi-body assembly of the DMC DeLorean, modelled from archival engineering drawings and reference photography. Over 200 individually constrained parts: body panels, the gullwing door mechanism, suspension geometry and a complete PRV V6 engine sub-assembly.\n\nRendered in SolidWorks Visualize with environment lighting and material assignments, plus an exploded-view animation. It placed in the top 14 of the APSC 171 design competition across all cohort entries.',
      technicalSpecs: [
        { label: 'Tool',        value: 'SolidWorks 2024 + Visualize' },
        { label: 'Part count',  value: '200+ unique constrained parts' },
        { label: 'Engine',      value: 'PRV V6 sub-assembly' },
        { label: 'Features',    value: 'Exploded View animation, photo rendering' },
        { label: 'Role',        value: 'Mechanical Team' },
        { label: 'Course',      value: 'APSC 171' },
      ],
      links: [],
    },
  },
  {
    id: 'rover-craft',
    category: 'competitive',
    title: 'Okanagan Rover Craft: Rover Power System',
    course: 'CIRC',
    role: 'Electrical Engineer',
    description:
      'Electrical Engineer on UBCO’s Canadian International Rover Challenge team: power-system requirements, LiFePO4 battery selection, protection architecture, and computing and telemetry planning for the rover. Ongoing.',
    tags: ['LiFePO4', 'Power Distribution', 'Battery Selection', 'Electrical Safety', 'Telemetry', 'CIRC'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Okanagan Rover Craft is UBC Okanagan’s team for the Canadian International Rover Challenge (CIRC). In its first competition, the 10th CIRC in Drumheller, Alberta, the team placed 14th of 27; that is a team result. I joined as an electrical engineer in September 2025, and most of my work has been on the rover’s power system: what the battery has to deliver, how that energy is protected and distributed, and what the electronics should be able to measure. The photo on this entry’s card is the team’s rover at that competition (photo: Okanagan Rover Craft); the battery selection described below came after it.\n\n' +
        'In 2025 I worked on the requirements and architecture for a 24 V-class LiFePO4 system. The battery had to be an off-the-shelf pack with an integrated battery management system rather than an undocumented custom build. From it, the design runs through protection close to the battery, a contactor for controlled disconnect, and individually fused branches for the drivetrain, the arm, computing and auxiliary loads, with DC-DC converters for the lower-voltage electronics. The intent is that a fault in one branch opens that branch’s protection rather than the main fuse; whether it actually does depends on fuse coordination that has not been tested.\n\n' +
        'In May 2026, safety-documentation feedback on the battery-to-distribution path turned up a connector problem. CIRC sizes each circuit’s protection to the smallest connector or conductor in it (Req. 4.1.2), and the XT90 proposed for a 50 A-class battery path is rated at about 40–45 A continuous in its datasheets. I looked at higher-rated interconnects, including Anderson-type connectors, along with main-fuse placement, the contactor and disconnect arrangement, busbar distribution and fusing after the DC-DC outputs. Which connector the rover ends up with is still open.\n\n' +
        'By autumn 2026 the battery requirements had narrowed: LiFePO4, 25.6 V nominal (8S), at least 50 A continuous with headroom for short peaks, a mass the chassis can carry, and a BMS with undervoltage lockout on every individual cell, which CIRC requires (Req. 3.3). I compared commercial packs from several suppliers on continuous and peak current, capacity, mass, BMS behaviour, UN38.3 and UL 2271 test documentation, lead time and delivery to Canada, and asked suppliers to confirm figures their listings left vague. In October 2026 the team chose a pack, and I assembled its supplier documentation for the safety package, noting where the lab reports name a generic model rather than the exact part number, and that a UL 2271 test report is not a UL certification. The team also settled on one main battery instead of adding a separate 12 V pack for the electronics, so the low-voltage loads will run from the main pack through protected DC-DC converters. The pack has not been installed or tested on the rover yet.\n\n' +
        'Also in October 2026 I helped choose a BeagleBone AI-64 to sit beside the rover’s NVIDIA Jetson: the Jetson keeps vision and other compute-heavy work, and the BeagleBone takes GPIO, I²C, SPI and UART interfacing, sensor acquisition and low-level monitoring. I have also been defining what the electrical system should report: battery voltage and current, power and transients, drive and arm motor current, the supply rails of both computers, and temperature and humidity near the battery and electronics (a BME688 is under consideration). These are requirements and selections; the boards, wiring and telemetry are still being designed and divided among the team.',
      technicalSpecs: [
        { label: 'Date',        value: 'Sep 2025 – Present' },
        { label: 'Role',        value: 'Electrical Engineer' },
        { label: 'Team',        value: 'Okanagan Rover Craft, UBC Okanagan · CIRC' },
        { label: 'Team result', value: '14th of 27, CIRC 2026, Drumheller, AB' },
        { label: 'Battery',     value: 'One LiFePO4 pack, 25.6 V nominal (8S) · selected Oct 2026, not yet installed' },
        { label: 'BMS',         value: 'Integrated, with per-cell undervoltage lockout (CIRC Req. 3.3)' },
        { label: 'Protection',  value: 'Protection at the battery · contactor · individually fused branches (design)' },
        { label: 'Computing',   value: 'NVIDIA Jetson + BeagleBone AI-64 for I/O and sensors (selected)' },
        { label: 'Telemetry',   value: 'Pack V/I, motor currents, supply rails, temperature and humidity (requirements)' },
      ],
      links: [],
    },
  },
  {
    id: 'ar2c-fpv',
    category: 'competitive',
    title: 'Aerial Robotics and Rocketry Club: FPV Systems',
    course: 'AR2C',
    role: 'Electrical Engineer · FPV Head Researcher',
    description:
      'Electrical Engineer and FPV Head Researcher for UBCO’s Aerial Robotics and Rocketry Club. Evaluated analog and digital first-person-view video architectures, and pitched the resulting proposal to secure CAD 5,000 in avionics sponsorship.',
    tags: ['FPV', 'Analog Video', 'RF', 'Avionics', 'Technical Proposals'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Head researcher for the club’s first-person-view video system: comparing analog and digital FPV architectures for a helicopter platform, then assembling and diagnosing the analog video chain (transmitters, antennas, cameras) down to component-level soldering and troubleshooting.\n\nThe technical side only mattered if it was funded. I wrote the FPV technical proposal and presented its budget directly to the CEO of Sanmina Corporation, securing CAD 5,000 in sponsorship for avionics hardware.',
      technicalSpecs: [
        { label: 'Date',        value: 'Sep 2023 – Sep 2025' },
        { label: 'Role',        value: 'Electrical Engineer · FPV Head Researcher' },
        { label: 'Scope',       value: 'Analog & digital FPV video architecture evaluation' },
        { label: 'Hardware',    value: 'Transmitters · antennas · cameras · analog video chain' },
        { label: 'Sponsorship', value: 'CAD 5,000, presented to the CEO of Sanmina Corporation' },
        { label: 'Team',        value: 'Aerial Robotics and Rocketry Club, UBC Okanagan' },
      ],
      links: [],
    },
  },

  // ── Professional Practice ─────────────────────────────────────────────────
  {
    id: 'consultation',
    category: 'practice',
    title: 'Indigenous Community Consultation',
    course: 'APSC 201',
    icon: 'gavel',
    description:
      'A consultation policy framework written for Gull Bay First Nation in Ontario, covering sustainable development and environmental stewardship.',
    tags: ['Policy Analysis', 'Stakeholder Engagement', 'Ethical Engineering', 'ICCP'],
    github: null,
    awards: [
      { id: 'consultation-practice', label: 'Professional Practice', tier: 'practice' },
    ],
    expandedDetails: {
      extendedDescription:
        'A policy analysis and framework document developed for Gull Bay First Nation (Ontario) in the context of resource development decisions governed by the Indigenous Community Consultation Policy (ICCP). The work examined how engineers bear legal and ethical obligations to engage with affected communities before and during infrastructure projects.\n\nThe framework addressed Free, Prior and Informed Consent (FPIC), environmental stewardship principles, and practical consultation timelines. Deliverables included a structured policy recommendation report and an oral presentation to a simulated stakeholder panel.',
      technicalSpecs: [
        { label: 'Context',      value: 'Gull Bay First Nation, Ontario' },
        { label: 'Framework',    value: 'ICCP · Indigenous Community Consultation Policy' },
        { label: 'Principle',    value: 'FPIC (Free, Prior and Informed Consent)' },
        { label: 'Deliverables', value: 'Policy report + stakeholder presentation' },
        { label: 'Course',       value: 'APSC 201 · Engineering Professionalism' },
      ],
      links: [],
    },
  },
  {
    id: 'whistler',
    category: 'practice',
    title: 'Whistler Inclusive Theatre',
    course: 'APSC 176',
    icon: 'accessibility_new',
    description:
      'APSC 176 final project. An accessibility audit and Universal Design proposal for a multi-purpose theatre in Whistler, BC.',
    tags: ['Universal Design', 'Accessibility Standards', 'CAD (Spatial)', 'Technical Writing'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'A Universal Design audit and retrofit proposal for a multi-purpose performing arts theatre in Whistler, BC. The project evaluated the existing facility against Canadian accessibility standards (CSA B651, BC Building Code) across twelve categories, including entrances, seating, washrooms, wayfinding, acoustics and emergency egress.\n\nThe final report proposed spatially specific design interventions: wider aisle clearances, distributed assistive listening system (ALS) coverage, tactile guide paths, and accessible service counter heights.',
      technicalSpecs: [
        { label: 'Standards',    value: 'CSA B651, BC Building Code Part 3' },
        { label: 'Audit scope',  value: '12 accessibility categories' },
        { label: 'ALS',          value: 'Assistive Listening System coverage mapping' },
        { label: 'Deliverable',  value: 'Technical report + stakeholder presentation' },
        { label: 'Course',       value: 'APSC 176 · final project, UBC Okanagan' },
      ],
      links: [],
    },
  },

  // ── Audio Systems Engineering & DSP ───────────────────────────────────────
  // Icons: 'speaker' is in the site's icon subset; graphic_eq and
  // surround_sound are not, and would print as ligature text if ever shown.
  {
    id: 'car-audio-dsp',
    caseStudy: '/projects/car-audio-dsp',
    category: 'audio',
    title: 'Measurement-Driven Automotive Audio Optimisation',
    icon: 'speaker',
    description:
      'Calibrated cabin measurements, Python analysis and a two-stage EQ for the factory speakers in my 2005 Toyota Echo.',
    tags: ['DSP', 'Biquad Filters', 'Python', 'NumPy', 'SciPy', 'Acoustic Measurement'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Correcting the factory audio in my 2005 Toyota Echo without replacing the speakers. I measured the cabin with a calibrated microphone, found the real problem was a frequency-dependent left/right imbalance, and built a two-stage EQ: a 127-point global curve and a small left/right correction (F1). The improvement is predicted until the car is remeasured.',
      technicalSpecs: [
        { label: 'Vehicle',     value: '2005 Toyota Echo · factory head unit and loudspeakers' },
        { label: 'Measurement', value: 'miniDSP UMIK-1, serial-specific calibration · 48 kHz / 24-bit PCM on Linux' },
        { label: 'Analysis',    value: 'Python · NumPy · SciPy · constrained optimisation' },
        { label: 'Stage 1',     value: 'Wavelet · 127-point global EQ' },
        { label: 'Stage 2',     value: 'Qudelix-5K · independent left/right parametric EQ (F1) · 2 Vrms output' },
        { label: 'Headroom',    value: 'Qudelix stage peaks at −1.9 dB net (calculated)' },
        { label: 'Status',      value: 'Configuration in use · not yet remeasured in the car' },
      ],
      links: [],
    },
  },
  {
    id: 'home-theatre-acoustics',
    caseStudy: '/projects/home-theatre-acoustics',
    category: 'audio',
    title: 'Home Theatre Acoustics & Lossless Digital Audio Architecture',
    icon: 'speaker',
    description:
      'Measuring a 5.1.2 Atmos system before changing it: room modes, subwoofer phase, timing, and a plan for lossless multichannel playback.',
    tags: ['Room EQ Wizard', 'Room Modes', 'Bass Management', 'Python', 'HDMI Audio', 'Plex'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Measuring what the receiver’s automatic calibration actually left at the seat in a 5.1.2 Atmos system: a trustworthy measurement chain, every channel swept, room modes, subwoofer phase and timing worked out, and a list of tests to run next. It also sets out a proposed architecture for lossless multichannel playback. No receiver setting has been changed yet.',
      technicalSpecs: [
        { label: 'System',      value: 'Pioneer VSX-935 · 5.1.2 · mixed-brand loudspeakers' },
        { label: 'Measurement', value: 'miniDSP UMIK-1 · REW 5.31.3 · 48 kHz log sweeps, one seat' },
        { label: 'Analysis',    value: 'Python · NumPy · SciPy · Matplotlib, offline from REW exports' },
        { label: 'Room',        value: '3.81 × 3.35 × 2.74 m · axial modes 45.0 / 51.1 / 62.5 Hz (calculated)' },
        { label: 'Status',      value: 'Baseline measured over the existing MCACC calibration · no setting changed · playback architecture proposed' },
        { label: 'Date',        value: 'December 2026' },
      ],
      links: [],
    },
  },

  // ── Software / Personal ───────────────────────────────────────────────────
  {
    id: 'feeble-presence',
    category: 'software',
    title: 'Feeble Presence',
    description: 'Discord Rich Presence integration for MediaMonkey 5.',
    tags: ['Python', 'Discord API', 'MediaMonkey'],
    github: 'https://github.com/NiccTM/Feeble_Presence',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Feeble Presence is a MediaMonkey 5 plugin that bridges the desktop music player to Discord\'s Rich Presence API, so Discord shows what is playing: track title, artist, album and elapsed progress.\n\nThe plugin hooks into MediaMonkey\'s COM/SDK interface, polls playback state on a configurable interval (5 seconds by default), and pushes updates over a local named pipe to the Discord IPC endpoint using the pypresence library.',
      technicalSpecs: [
        { label: 'Language',    value: 'Python' },
        { label: 'Player',      value: 'MediaMonkey 5 (COM/SDK hooks)' },
        { label: 'IPC',         value: 'Discord local named pipe · pypresence' },
        { label: 'Polling',     value: '5 s default, configurable' },
        { label: 'Fields',      value: 'State, Details, Timestamps, Cover Art' },
      ],
      links: [
        { label: 'GitHub', url: 'https://github.com/NiccTM/Feeble_Presence', icon: 'open_in_new' },
      ],
    },
  },
  {
    id: 'ecosort',
    category: 'software',
    title: 'EcoSort',
    course: 'CMPE 246',
    description: 'CMPE 246 final project. A YOLOv8 model classifies an item held still for about 1.5 s, and the result drives a servo flap towards compost, recycling or landfill. Shown working over one sorting run; accuracy was not formally measured.',
    tags: ['Raspberry Pi', 'Python', 'YOLOv8', 'Roboflow', 'Computer Vision', 'React', 'Vercel', 'PWM', 'Servo'],
    github: 'https://github.com/NiccTM/CMPE246_G16_Trash_Organizer',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'A YOLOv8 model trained on rubbish and served from Roboflow, deciding which bin an item belongs in. The browser takes a centre square out of the frame, scales it to 640×640 and sends it as base64. The boxes that come back are in that 640-space, so they have to be mapped back through the crop to land on the right pixels of the original image; getting that transform wrong is the difference between a box on the object and a box beside it.\n\nThe API key never reaches the browser. A Vercel serverless function holds it and applies per-IP and global rate limits, because a public inference endpoint with the key in the bundle is someone else’s compute bill waiting to happen.\n\nOn the hardware side, the classification drives a servo flap over PWM that pushes each item towards compost, recycling or landfill.',
      technicalSpecs: [
        { label: 'Model',         value: 'YOLOv8 · yolov8-trash-detections-kgnug v11' },
        { label: 'Inference',     value: 'Roboflow hosted API · confidence 65%, overlap 30%' },
        { label: 'Preprocessing', value: 'Centre-square crop → 640×640 JPEG' },
        { label: 'Coord mapping', value: 'RF 640-space → crop offset → original → display px' },
        { label: 'Backend',       value: 'Vercel serverless · rate limit 5 req/IP/hr' },
        { label: 'Frontend',      value: 'React · CSS absolute bounding boxes (this page’s live demo)' },
        { label: 'Platform',      value: 'Raspberry Pi 5 · Freenove IMX219 camera (physical build)' },
        { label: 'MCU',           value: 'Microcontroller · servo PWM actuation' },
        { label: 'Actuator',      value: 'Servo-driven diverter flap · centre position calibrated' },
        { label: 'Cycle',         value: '~1.5 s hold-still auto-scan trigger' },
        { label: 'Validation',    value: 'Not formally measured; demonstrated live over a single sorting run' },
        { label: 'Date',          value: 'Jan 2026 – Apr 2026' },
        { label: 'Course',        value: 'CMPE 246 · final project, UBC Okanagan' },
      ],
      subSystems: [
        {
          id:          'vision',
          title:       'Sub-System 1: Vision & ML Pipeline',
          icon:        'visibility',
          description: 'Integration of Roboflow API for bounding box detection and classification.',
          images: [],
        },
        {
          id:          'electronics',
          title:       'Sub-System 2: Control Electronics',
          icon:        'memory',
          description: 'Microcontroller logic processing classification outputs to drive physical actuators.',
          images: [
            { src: '/20260321_172148.jpg', label: 'UBCO Bin Reference',        caption: 'Target bins · garbage, recycle, returnables, compost, e-waste' },
            { src: '/20260321_200413.jpg', label: 'Detection Test · Red Bull', caption: 'Live Roboflow inference on returnable can' },
          ],
        },
        {
          id:          'mechanical',
          title:       'Sub-System 3: Mechanical Assembly',
          icon:        'settings',
          description: 'Custom diverter mechanism routing items to respective waste bins based on servo positioning.',
          images: [
            { src: '/20260321_210541.jpg', label: 'Background Substitution Test', caption: 'UI calibration · background subtraction frame capture' },
            { src: '/20260321_210639.jpg', label: 'LCD Screen Test',              caption: 'LCD display output · classification result readout' },
          ],
        },
      ],
      links: [
        { label: 'GitHub', url: 'https://github.com/NiccTM/CMPE246_G16_Trash_Organizer', icon: 'open_in_new' },
      ],
    },
  },
  {
    id: 'bldc-motor',
    caseStudy: '/projects/bldc-motor',
    category: 'software',
    title: 'Custom 3-Phase High-Speed BLDC Inrunner',
    course: 'ENGR 320',
    description: 'ENGR 320 motor design. A 9-slot stator and 8-pole rotor (16 magnets, N-N-S-S pairs), hand-wound in 24 AWG enamelled copper, built to a $100 CAD budget.',
    tags: ['Hardware', 'Electronics', '3D Printing', 'Motor Control', 'BLDC', 'ESC'],
    github: null,
    awards: [],
    expandedDetails: {
      extendedDescription:
        'A three-phase brushless inrunner with a custom 3D-printed stator, rotor and housing. The magnets, copper wire, steel bolts and ESC were bought. The 9-slot stator and 8-pole rotor were drawn in CAD and printed in PLA and PLA+; the base, rotor and magnet holders were later reprinted in PETG HF. Resistive heating in the windings meant continuous runs had to be kept short so the PLA+ stator (glass transition ≈ 55°C) would not soften and warp into the rotor. No temperature was measured. A stator that softens while it is running has stopped being a stator.\n\nThe winding took two attempts. With 9 teeth and 8 rotor poles, ABCABCABC left each phase’s three coils 120° apart electrically, so their torque cancelled and the motor oscillated instead of rotating. Regrouping to AaABbBCcC put each phase on three neighbouring teeth, the middle coil wound the opposite way, and it turned cleanly. The printed stator teeth were also replaced with steel bolts, alongside a move from 50 to about 200 turns per pole: PLA has a relative permeability of about 1, which is to say it is magnetically indistinguishable from air.\n\nThe finished bill of materials came to $94.92 CAD against a $100 budget.',
      technicalSpecs: [
        { label: 'Topology',         value: '3-phase inrunner · 9-slot stator / 8-pole rotor (16 magnets, N-N-S-S pairs)' },
        { label: 'Connection',       value: 'Wye (Star)' },
        { label: 'Winding',          value: '24 AWG enamelled copper · ~200 turns/pole' },
        { label: 'Phase resistance', value: '2.02 Ω, calculated (3 × 0.672 Ω in series)' },
        { label: 'Stator teeth',     value: 'Steel bolts, μᵣ ≈ 200 nominal (replaced PLA, μᵣ ≈ 1)' },
        { label: 'Rotor / base',     value: 'PETG HF (Tg 66°C per datasheet; was PLA / PLA+, Tg ≈ 55°C)' },
        { label: 'Control MCU',      value: 'Arduino Uno · PWM via Servo.h' },
        { label: 'ESC',              value: 'Hobbywing Skywalker 30A V2 (rated 30 A)' },
        { label: 'BOM total',        value: '$94.92 CAD (budget: $100)' },
        { label: 'Date',             value: 'Jan 2026 – Apr 2026' },
        { label: 'Course',           value: 'ENGR 320 · motor design project, UBC Okanagan' },
      ],
      links: [],
    },
  },
  {
    id: 'nupower-p100',
    caseStudy: '/projects/nupower-p100',
    category: 'software',
    title: 'NuPower P100: Car Display Firmware Investigation',
    description: 'A read-only firmware backup over USB, offline reverse engineering and a bare-metal display test on an aftermarket Android Auto car display. The display still does not work; the write-up records where software stops.',
    tags: ['RISC-V', 'Rust', 'Reverse Engineering', 'Allwinner F133', 'FEL', 'Unicorn'],
    github: null,
    icon: 'memory',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'An aftermarket wireless Android Auto display on an Allwinner F133-B. Its 16 MiB flash was backed up over the boot ROM\'s USB mode, read three times with identical results, and taken apart offline: the settings format, the backlight table and the kernel\'s display driver. Night brightness was raised from 25 to 40 through the unit\'s own update path.\n\nAfter a backlight-frequency change the screen went blank, and it stayed uniform grey after the change was reversed byte for byte and the firmware and its settings file were returned to factory. A bare-metal Rust probe, validated under emulation first, then drove the display controller directly from on-chip RAM: frames were generated and every configuration register read back as planned, and the panel showed the same grey for white, black, colour bars and a grid. The display still does not work; the case study sets out what software proved and where it stops.',
      technicalSpecs: [
        { label: 'Device',     value: 'Aftermarket 7-inch wireless Android Auto car display' },
        { label: 'SoC',        value: 'Allwinner F133-B · RISC-V (T-Head C906) · Melis RTOS' },
        { label: 'Panel',      value: '1024 × 600 parallel RGB · 51 MHz pixel clock' },
        { label: 'Flash',      value: '16 MiB SPI-NOR (Eon EN25QH128) · read three times, identical' },
        { label: 'Access',     value: 'USB FEL boot mode via microSD switcher · WinUSB on that one device' },
        { label: 'Probe',      value: 'Bare-metal Rust, RAM only · emulated (Unicorn) with a register allowlist' },
        { label: 'Status',     value: 'Display not working · software diagnostics exhausted' },
        { label: 'Date',       value: 'November 2026' },
        { label: 'Assistance', value: 'Done with Claude Code (Anthropic) for analysis and tooling; every step that touched the unit was approved by me' },
      ],
      links: [],
    },
  },
  {
    id: 'algotraderos',
    category: 'software',
    title: 'AlgoTraderOS: Algorithmic Trading System',
    description: 'An event-driven trading system for the TSX: a Python asyncio pipeline runs a long-only volatility breakout strategy, a Rust (PyO3) extension handles the limit-order price-walk maths, and a React dashboard sits on top.',
    tags: ['Python', 'asyncio', 'Rust', 'PyO3', 'React', 'FastAPI', 'IBKR', 'Anthropic'],
    github: null,
    icon: 'electric_bolt',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'AlgoTraderOS is an event-driven trading system built around a single asyncio queue of typed, frozen-dataclass events. Everything flows through one pipeline (Market → Signal → Order → Fill) coordinated by a central TradingEngine that auto-detects its run mode. It operates in four: BACKTEST against a local parquet data lake, PAPER against Interactive Brokers, QUESTRADE against live TSX data/execution, and a HYBRID mode that takes Questrade data with IBKR execution.\n\nThe production strategy is a Keltner-channel volatility breakout (Hull moving-average channels with ADX and Bollinger-squeeze filters). It is deliberately long-only and exit-only, never selling short, as a hard cash-account compliance invariant, not a stylistic choice. An Anthropic LLM layer scores breakout quality and produces probabilistic forecasts via tool-use, but stays strictly advisory: any API error, timeout, or malformed response fails open to a neutral default so trading can never halt on an outage.\n\nThe hot path is a Rust PyO3 extension (algo_core.pyd) that runs the limit-order price-walk math. Optuna Bayesian optimization plus a multi-horizon Monte Carlo sweep drive parameter tuning, and a FastAPI + React 19 dashboard streams live fills over WebSocket. The process is Windows-tuned: ProactorEventLoop, realtime priority class, and CPU-affinity pinning for deterministic execution latency.',
      technicalSpecs: [
        { label: 'Market',       value: 'Canadian equities (TSX), small retail account' },
        { label: 'Architecture', value: 'Event-driven asyncio pipeline · Market→Signal→Order→Fill' },
        { label: 'Strategy',     value: 'Keltner volatility breakout · long-only, exit-only' },
        { label: 'AI layer',     value: 'Anthropic LLM signal validation + forecasts (fail-open)' },
        { label: 'Native core',  value: 'Rust PyO3 → algo_core.pyd · execution price-walk' },
        { label: 'Brokers',      value: 'IBKR (ib_insync) + Questrade REST · 4 run modes' },
        { label: 'Optimization', value: 'Optuna Bayesian + multi-horizon Monte Carlo' },
        { label: 'Dashboard',    value: 'FastAPI + React 19 + Vite · WebSocket live tape' },
      ],
      subSystemsLabel: 'Interface',
      subSystems: [
        {
          id: 'ui',
          title: 'React 19 live dashboard',
          icon: 'photo_library',
          description: 'FastAPI + WebSocket command center. Click any screen to enlarge.',
          images: [
            { src: '/project-shots/algotraderos/06_live_active.png', label: 'Live Command Center', caption: 'Equity curve, order execution, and per-trade passport' },
            { src: '/project-shots/algotraderos/08_risk_active.png', label: 'Risk',                 caption: 'Position risk, exposure, and drawdown' },
            { src: '/project-shots/algotraderos/03_optimize.png',    label: 'Optimization',         caption: 'Optuna + multi-horizon Monte Carlo sweeps' },
          ],
        },
      ],
      links: [],
    },
  },
  {
    id: 'tracesight',
    category: 'software',
    title: 'Tracesight: Congressional & Insider Trade Intelligence',
    description: 'Ingests U.S. House, Senate and SEC Form 4 disclosures, scores the trades they reveal, and backtests them against the market.',
    tags: ['Flask', 'PostgreSQL', 'React', 'SQLAlchemy', 'Signal Engine', 'Backtesting'],
    github: null,
    icon: 'search',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'Tracesight is a Congressional and SEC trading tracker. Scrapers pull House PTRs, Senate PTRs, and SEC Form 4 insider filings into a PostgreSQL corpus (12,000+ SEC rows, 11,000+ House rows), where a signal engine scores recent trades by source (SEC weighted 1.0, Senate 0.6, House 0.4) with time decay, then assigns conviction labels such as Institutional Swarm, SEC Opportunistic, Cross-Source Corroboration, and Political Lead.\n\nA large part of the work is deciding what is not a signal. Pre-scheduled 10b5-1 plans and sell-to-cover tax liquidations carry zero idiosyncratic alpha by construction, so they are mechanically zeroed out of scoring, around 12.8% of the SEC corpus, while still being preserved for audit rather than deleted. A per-transaction footnote classifier pins tax-withholding precision at 1.000 by design, because a single false zero on a discretionary trade silently destroys a real signal.\n\nOn top sits the analytics layer: a fixed-horizon backtester (T+20 / T+60 / T+90) computes beta-adjusted alpha against sector-ETF benchmarks, a filer leaderboard ranks individuals by raw mean alpha with a stale-while-revalidate cache, and a strict-FIFO tax-lot ledger tracks realized, fee-net paper-trading P&L. A React dashboard fronts it, with Discord and email alerting behind dispatch deduplication.',
      technicalSpecs: [
        { label: 'Backend',       value: 'Flask + SQLAlchemy + PostgreSQL' },
        { label: 'Frontend',      value: 'React trades dashboard' },
        { label: 'Sources',       value: 'House PTR, Senate PTR, SEC Form 4 (12k+ / 11k+ rows)' },
        { label: 'Signal engine', value: 'Source-weighted decay scoring + conviction labels' },
        { label: 'Noise control', value: '10b5-1 + tax-withholding suppression (audit-preserving)' },
        { label: 'Backtest',      value: 'Fixed-horizon T+20/60/90 beta-adjusted alpha vs sector ETF' },
        { label: 'Leaderboard',   value: 'Filers ranked by raw mean alpha (SWR-cached)' },
        { label: 'Paper trading', value: 'Strict-FIFO tax-lot ledger · fee-net realized P&L' },
      ],
      subSystemsLabel: 'Interface',
      subSystems: [
        {
          id: 'ui',
          title: 'React trades dashboard',
          icon: 'photo_library',
          description: 'Signal research surface. Click any screen to enlarge.',
          images: [
            { src: '/project-shots/tracesight/tracesight-2-leaderboard.png',  label: 'Insider Leaderboard', caption: 'Filers ranked by β-adjusted alpha (T+90)' },
            { src: '/project-shots/tracesight/tracesight-5-signals.png',       label: 'Signal Engine',       caption: 'Conviction-scored trades by source and label' },
            { src: '/project-shots/tracesight/tracesight-4-paper-trading.png', label: 'Paper Trading',       caption: 'Strict-FIFO simulated ledger and P&L' },
          ],
        },
      ],
      links: [],
    },
  },
  {
    id: 'signalvault',
    category: 'software',
    title: 'SignalVault: Forensic Audio Preservation',
    description: 'A Python pipeline that turns high-resolution vinyl rips into archival packages, each one checksummed so it can be proven unaltered later.',
    tags: ['Python', 'DSP', 'PySide6', 'Audio Preservation', 'IASA-TC 04', 'FADGI', 'BWF/FLAC'],
    github: null,
    icon: 'library_music',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'SignalVault is a long-running headless pipeline for audio preservation. It ingests high-resolution transfers (24-bit/96 kHz vinyl rips, plus DSD/FLAC/MP3 via a universal decoder) and applies forensic restoration, segmentation, metadata enrichment, and analysis, then emits a tiered archival package following IASA-TC 04 and FADGI-aligned conventions. Before any DSP runs, a bit-exact raw copy of the source is sealed, and every transformation from that point on is logged as a PREMIS event, so the whole chain is defensible after the fact.\n\nThe preservation philosophy is that archival math must be static, never dynamic. Loudness normalisation is always a single linear scalar, 10^((target − measured)/20) broadcast across the array, never a compressor, limiter, or envelope shaper, because any envelope alteration would disqualify the file as a preservation derivative. That rule shapes the output tiers: a forensic raw copy, an unsegmented full-side BWF preservation master with no DSP, per-track restoration BWF masters, and access-tier FLACs.\n\nEvery run produces an A–F conformance score (labelled an Audio Preservation Conformance Score, FADGI-aligned; audio FADGI is pass/fail aim points, not a star rating), SHA-256 fixity manifests, and METS + PBCore repository XML. A PySide6 operator console fronts the pipeline with a local SQLite job history that is explicitly not treated as preservation truth, alongside scheduled fixity audits, BagIt transfer export, and experimental C2PA provenance signing.',
      technicalSpecs: [
        { label: 'Language',    value: 'Python · headless pipeline + PySide6 console' },
        { label: 'Target',      value: '24-bit / 96 kHz analog preservation (PCM_24/32/Float)' },
        { label: 'Conformance', value: 'Audio Preservation Conformance Score (FADGI-aligned), A–F' },
        { label: 'Loudness',    value: 'EBU R128 single linear scalar · no compression/limiting' },
        { label: 'Standards',   value: 'IASA-TC 04, BWF (bext), METS + PBCore, PREMIS' },
        { label: 'Fixity',      value: 'SHA-256 manifests + scheduled audit CLI + BagIt export' },
        { label: 'Tiers',       value: 'Forensic raw → preservation BWF → restoration BWF → access FLAC' },
        { label: 'Provenance',  value: 'Experimental C2PA signing (c2patool)' },
      ],
      subSystemsLabel: 'Interface',
      subSystems: [
        {
          id: 'ui',
          title: 'PySide6 operator console',
          icon: 'photo_library',
          description: 'Preservation workflow. Click any screen to enlarge.',
          images: [
            { src: '/project-shots/signalvault/06-soundcheck.png', label: 'Sound Check', caption: 'Raw-vs-restored audition + 1/3-octave spectral deviation' },
            { src: '/project-shots/signalvault/05-equipment.png',  label: 'Equipment',  caption: 'ADC / capture-chain calibration and ledger' },
            { src: '/project-shots/signalvault/08-export.png',     label: 'Export',     caption: 'BagIt transfer and archival package export' },
          ],
        },
      ],
      links: [],
    },
  },
  {
    id: 'liquidaudio',
    category: 'software',
    title: 'LiquidAudio Pro: Archival Audio Extraction',
    description: 'A Windows app that pulls audio off Blu-ray, DVD and SACD discs, hashing the source and the result so every extraction can be audited.',
    tags: ['Python', 'PySide6 / Qt', 'FFmpeg', 'Blu-ray', 'DSD', 'FLAC', 'PyInstaller'],
    github: null,
    icon: 'album',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'LiquidAudio Pro is a desktop application, not a pile of scripts, for pulling audio out of optical-disc sources and turning it into a clean archival result. It handles Blu-ray, DVD and SACD alongside PCM, WAV, FLAC, ALAC and DSD, which means dealing with the container and filesystem structures needed to find the right stream in the first place.\n\nMost of the work is in the parsers: Blu-ray MPLS playlists, MPEG transport-stream PAT/PMT tables, DVD IFO structures, DSF/DFF headers, WAV and WAV Extensible, and Blu-ray LPCM. On top of that sits demuxing, decoding, encoding, source inspection, candidate-file scanning, batch processing and metadata handling, with FFmpeg used where a mature codec implementation is the safer choice.\n\nThat last point drove one of the decisions I am most comfortable defending. An internal FLAC encoder was not standards-safe enough to trust, so rather than leave it enabled because it made the feature list longer, I disabled it and fell back to a known-good path.\n\nExtractions produce a report rather than just a file: source and destination hashes, payload CRCs, metadata, warnings and actions taken. Job state persists so an interrupted run can recover. The UI is a frameless, translucent Windows shell with high-DPI support, drag and drop, tray integration and a context-menu extraction command, and the project is packaged with PyInstaller behind release-ZIP validation and system checks.',
      technicalSpecs: [
        { label: 'Language',   value: 'Python · PySide6 / Qt desktop app' },
        { label: 'Sources',    value: 'Blu-ray, DVD, SACD, PCM, WAV, FLAC, ALAC, DSD' },
        { label: 'Parsers',    value: 'MPLS, MPEG-TS PAT/PMT, DVD IFO, DSF/DFF, WAV Extensible, LPCM' },
        { label: 'Codecs',     value: 'FFmpeg integration · internal FLAC path disabled as unsafe' },
        { label: 'Integrity',  value: 'Source/destination hashes, payload CRCs, audit reports' },
        { label: 'Resilience', value: 'Persisted job state with crash recovery' },
        { label: 'Packaging',  value: 'PyInstaller, release-ZIP validation, system checks' },
        { label: 'Testing',    value: 'Parsers, media handling, job state, UI and regression suites' },
      ],
      links: [],
    },
  },
  {
    id: 'rigpilot',
    category: 'software',
    title: 'RigPilot: Windows Hardware Control Suite',
    description: 'A Windows desktop suite for GPU fan, power and clock control. Every change goes through a signed driver or a documented vendor API, and any failed change rolls back.',
    tags: ['.NET 10', 'WPF', 'C#', 'Windows Service', 'PawnIO', 'NVAPI/NVML', 'Hardware'],
    github: 'https://github.com/NiccTM/rigpilot',
    icon: 'memory',
    awards: [],
    expandedDetails: {
      extendedDescription:
        'RigPilot is a Windows desktop control suite inspired by G-Helper\'s low-friction workflow. Because desktop hardware has no universal control interface, every read or write is mediated by a capability-gated hardware adapter using a signed PawnIO path or a documented vendor API, never WinRing0 or a vulnerable-driver bypass. A boot-capable Windows service owns the hardware; the WPF dashboard, CLI, and crash-isolated adapter, automation, and effect hosts all talk to it over versioned, length-prefixed JSON on secured named pipes.\n\nProfiles apply transactionally: a rollback snapshot is persisted before the first write, each control domain is verified by read-back, and any failure or cancellation rolls back every attempted domain in reverse safety order. Voltage is never raised automatically and never applied at startup; a stale cooling sensor fails toward maximum cooling and firmware control; and capability labels (Verified, Experimental, Read-only, Blocked) are treated as evidence claims that are never widened for UI convenience.\n\nThe implemented surface includes NVAPI/NVML GPU fan, power-limit, and clock-offset control (arm-gated and Experimental, run out-of-process in a recyclable helper that fails safe to firmware if it dies), fan commissioning with bounded identification pulses, LibreHardwareMonitor telemetry through a signed PawnIO driver, and RGB routing across Windows Dynamic Lighting, an OpenRGB bridge, and verified adapters. It is extensible through Ed25519-signed .pcha adapter packs with a public SDK. Built on .NET 10 and WPF as a framework-dependent x64 deployment.',
      technicalSpecs: [
        { label: 'Framework',     value: '.NET 10, WPF · Windows service + isolated hosts' },
        { label: 'IPC',           value: 'Versioned length-prefixed JSON over secured named pipes' },
        { label: 'Safety',        value: 'Transactional apply, pre-write rollback snapshot, read-back verify' },
        { label: 'GPU control',   value: 'NVAPI/NVML fan/power/clock · arm-gated, fail-safe to firmware' },
        { label: 'Telemetry',     value: 'LibreHardwareMonitor via signed PawnIO driver' },
        { label: 'Cooling',       value: '5-point fan calibration, hysteresis, stale-sensor fail-safe' },
        { label: 'Lighting',      value: 'Windows Dynamic Lighting + OpenRGB + verified adapters' },
        { label: 'Extensibility', value: 'Ed25519-signed .pcha adapter packs + public SDK' },
        { label: 'License',       value: 'GPL-3.0 · Windows 11 24H2 x64' },
      ],
      subSystemsLabel: 'Interface',
      subSystems: [
        {
          id: 'ui',
          title: 'WPF dashboard',
          icon: 'photo_library',
          description: 'Hardware control surface. Click any screen to enlarge.',
          images: [
            { src: '/project-shots/rigpilot/01-overview-clean.png', label: 'Overview', caption: 'Live sensors, safety state, and control readiness' },
            { src: '/project-shots/rigpilot/03-cooling-clean.png',  label: 'Cooling',  caption: 'Fan curves, calibration, and thermal ceilings' },
            { src: '/project-shots/rigpilot/05-lighting-clean.png', label: 'Lighting', caption: 'RGB routing across Dynamic Lighting / OpenRGB' },
          ],
        },
      ],
      links: [
        { label: 'GitHub', url: 'https://github.com/NiccTM/rigpilot', icon: 'open_in_new' },
      ],
    },
  },
]

// ─── Water Contact Sensor -- UAS Aerospace Team ───────────────────────────────
export const waterSenseAerospace = {
  title:       '2nd Year UAS Aerospace Team: Water Contact Sensor',
  descriptor:  'Schematic capture and PCB layout for a drone-mounted water detection system.',
  application: 'Detects when a tube lowered from a UAV touches the water inside a target barrel.',
  team:        'UBCO UAS Aerospace Team · 2nd Year',
  images: {
    schematic: {
      src:     '/Water_Sense_AerospaceTeam_SCH.jpg',
      label:   'Schematic Capture',
      caption: 'Full schematic, photographed on screen at the time. The original photograph, uncropped · sensor circuit, signal conditioning, connector pinout',
      alt:     'Photograph of the KiCad schematic on a laptop screen: an LM741 op-amp with resistor dividers on both inputs, an LED indicator on its output, a two-pin screw terminal for the sense leads and a three-pin terminal for data, ground and +5 V',
    },
    pcb: {
      src:     '/Water_Sense_AerospaceTeam_PCB.jpg',
      label:   'PCB Layout',
      caption: 'KiCad 7.0 PCB layout, photographed on screen at the time. The original photograph, uncropped · component placement and routing',
      alt:     'Photograph of the KiCad PCB editor on a laptop screen: the two-layer Water Level Sensor V.1 board with the op-amp, resistors, LED, two screw terminals and four mounting holes',
    },
  },
  technicalSpecs: [
    { label: 'Application', value: 'UAV tube-water contact detection in target barrel' },
    { label: 'Tool',        value: 'KiCad 7.0' },
    { label: 'Focus',       value: 'Schematic capture + PCB layout' },
    { label: 'Team',        value: 'UBCO UAS Aerospace Team' },
    { label: 'Year',        value: '2nd Year Engineering' },
  ],
}

// ─── Archive Modules ──────────────────────────────────────────────────────────
export const archiveData = [
  {
    id:         'hifi-audio',
    module:     2,
    title:      'High-Fidelity Audio',
    descriptor: 'Analog and digital lossless audio hardware chain.',
    spec:       'Rega Planar 2 · Creek CD43 Mk2 · Luxman K-205 Cassette Deck',
    icon:       'speaker',
    images: [
      {
        src:     '/RegaP2_CreekCD43MK2_LuxmanK202_v2.jpg',
        label:   'Rega P2 · Creek CD43 Mk2 · Luxman K-205',
        caption: 'Bedroom signal chain · turntable, CD player, cassette deck',
      },
      {
        src:     '/RegaP2_VINYL.jpg',
        label:   'Rega Planar 2 + Vinyl',
        caption: 'AT-VM95ML cartridge · belt-drive deck · 33⅓ RPM',
      },
    ],
  },
  {
    id:         'workshop',
    module:     6,
    title:      'Workshop Infrastructure',
    descriptor: 'A heavy-duty workbench for mechanical and electronics work.',
    spec:       'Built with a housemate over a weekend.',
    icon:       'handyman',
    images: [
      {
        src:     '/Built_WoodWorkBench.jpg',
        label:   'Heavy-Duty Workbench',
        caption: 'Co-built with EE housemate · supports mechanical + electronics testing loads',
      },
    ],
  },
]

// ─── Hardware Diagnostics & Repair ───────────────────────────────────────────
export const hardwareDiagnostics = {
  title:      'Hardware Diagnostics & Repair',
  descriptor: 'Full teardowns, thermal compound replacement, drive servicing, and OS-level software repair.',
  categories: [
    {
      key:         'compute',
      label:       'Compute',
      description: 'GPU and laptop teardowns, thermal treatment, SSD and software repair.',
      images: [
        { src: '/ASUS_gaming_laptop.jpg', fault: 'Thermal throttling under load, as reported', result: 'Quantitative before-and-after temperature measurements are not available in the project records', note:
          'Stripped to the board, cleared the fan and fin stack, and replaced the factory compound with Thermal Grizzly PhaseSheet PTM. I chose a phase-change sheet over a paste because, on a die that runs this hot in a chassis this thin, paste can pump out from under the cold plate with heat cycling; degraded thermal interface was the suspected cause here, not a confirmed one. SSD and OS-level repair while it was open.', label: 'ASUS ROG Gaming Laptop', caption: 'Full disassembly · Thermal Grizzly PhaseSheet PTM reapplication · software repair · SSD repair' },
        { src: '/MSI_gaming_laptop.jpg', fault: 'Thermal throttling, as reported', result: 'Quantitative before-and-after temperature measurements are not available in the project records', note:
          'Three mid-range laptops in for the same complaint and given the same job. The suspected cause was dried-out factory paste; it was the cheapest thing to rule out, and worth doing before assuming anything is wrong with the silicon. Full clean, fan and fin stack cleared, fresh Arctic MX-6 on the die, plus SSD and software repair. The notes on these three are one note because the work was the same.',  label: 'MSI Gaming Laptop',      caption: 'Full clean · Arctic MX-6 thermal paste reapplication · software repair · SSD repair' },
        { src: '/ASUS_laptop.jpg', fault: 'Thermal throttling, as reported', result: 'Quantitative before-and-after temperature measurements are not available in the project records', note:
          'Three mid-range laptops in for the same complaint and given the same job. The suspected cause was dried-out factory paste; it was the cheapest thing to rule out, and worth doing before assuming anything is wrong with the silicon. Full clean, fan and fin stack cleared, fresh Arctic MX-6 on the die, plus SSD and software repair. The notes on these three are one note because the work was the same.',        label: 'ASUS Laptop',            caption: 'Full clean · Arctic MX-6 thermal paste reapplication · software repair · SSD repair' },
        { src: '/Acer_laptop.jpg', fault: 'Thermal throttling, as reported', result: 'Quantitative before-and-after temperature measurements are not available in the project records', note:
          'Three mid-range laptops in for the same complaint and given the same job. The suspected cause was dried-out factory paste; it was the cheapest thing to rule out, and worth doing before assuming anything is wrong with the silicon. Full clean, fan and fin stack cleared, fresh Arctic MX-6 on the die, plus SSD and software repair. The notes on these three are one note because the work was the same.',        label: 'Acer Laptop',            caption: 'Full clean · Arctic MX-6 thermal paste reapplication · software repair · SSD repair' },
        { src: '/Zotac_RTX3090_v2.jpg', fault: 'Thermal throttling, as reported', result: 'Quantitative before-and-after temperature measurements are not available in the project records', note:
          'The same suspected cause as the laptops. Full teardown, fin stack and fans cleaned out, and Thermal Grizzly PhaseSheet PTM in place of the factory compound, chosen for the same reason as on the ROG: a phase-change sheet is less prone to pumping out than paste on a die this hot. Software repair alongside it.',      label: 'Zotac RTX 3090',         caption: 'Full card clean · Thermal Grizzly PhaseSheet PTM reapplication · software repair' },
      ],
    },
    {
      key:         'analog',
      label:       'Analog',
      description: 'Headphone driver inspection and cable servicing.',
      images: [
        { src: '/beats_headphone_v2.jpg', fault: 'One channel dead', result: 'Both channels playing after re-termination (observed)', note:
          'The driver checked out, which put the suspected fault in the cable, and re-terminating it brought the dead side back, which confirmed it. That order is worth keeping: the driver is the expensive thing to be wrong and the least likely one, and a cable flexed at the same point for years is the most likely.', label: 'Beats Headphone', caption: 'Driver inspection · cable re-termination' },
      ],
    },
    {
      key:         'digital',
      label:       'Digital',
      description: 'Optical drive inspection, disc mechanism cleaning and servicing.',
      images: [
        { src: '/20260907_151337.jpg', to: '/hobbies/cd-player', fault: 'Intermittent mistracking on known-good discs (observed)', result: 'Usable, not repaired: occasional skips on marginal tracks; ageing KSS-213B pickup suspected', label: 'Musical Fidelity A3.2 CD', caption: 'Transport service · sled rail and gear train · pickup trimmer adjustment' },
        { src: '/DVD_player.jpg', fault: 'Tray and transport mechanism', result: 'Working after the service (observed)', note:
          'The tray and transport mechanism were the whole problem here. A full teardown, a clean and fresh lubrication fixed it outright, which the same service on the Musical Fidelity A3.2 did not do. That is the case for doing the mechanical work before touching anything optical: when it works you are finished, and when it does not you have ruled something out.', label: 'DVD Player', caption: 'Internal inspection · full disc drive disassembly · laser sled cleaning · mechanism lubrication' },
      ],
    },
  ],
}

// ─── Contact ──────────────────────────────────────────────────────────────────
export const contact = {
  email: 'nic.piraino2005@gmail.com',
}

// ─── Social / External Links ──────────────────────────────────────────────────
export const socialLinks = [
  {
    id: 'github',
    label: 'GitHub',
    icon: 'code',
    url: 'https://github.com/NiccTM',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'person',
    url: 'https://www.linkedin.com/in/nic-piraino/',
  },
  {
    id: 'discogs',
    label: 'Discogs',
    icon: 'album',
    url: 'https://www.discogs.com/user/NiccTM',
  },
]
