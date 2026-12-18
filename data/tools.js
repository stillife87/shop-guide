/*
  Data for the calculators. Every value comes from the book:
  Bandsaw blades (Ch. 3, §3.4), Drill speed chart (Ch. 2, §2.8),
  Vertical mill (Ch. 16, §16.3), Metal lathe (Ch. 17, §17.6), Wood lathe (Ch. 15, §15.6).
  Speeds use the book's formula: RPM = SFM x 3.82 / diameter (in inches).
*/
window.TOOLS = {
  bandsaw: {
    ref: 'Ch. 3, §3.4',
    blades: [
      { width: '1/2"', radius: 5, use: 'Resawing, ripping, straight cuts, and large, gentle curves' },
      { width: '3/8"', radius: 2, use: 'General-purpose work with moderate curves and straight cuts' },
      { width: '1/4"', radius: 1, use: 'Tight curves, small parts, and detailed shapes' }
    ]
  },

  drill: {
    ref: 'Ch. 2, §2.8',
    top: 3000,
    round: 50,
    sizes: ['1/16', '1/8', '3/16', '1/4', '5/16', '3/8', '7/16', '1/2', '5/8', '3/4', '1'],
    materials: [
      { id: 'softwood', name: 'Softwood', sfm: 250, kind: 'wood', note: 'Back out every 1/2" of depth to clear chips. Burning or smoke means the speed is too high or the bit is dull. Use a sacrificial board under through-holes.' },
      { id: 'hardwood', name: 'Hardwood, plywood, MDF', sfm: 150, kind: 'wood', note: 'Back out every 1/2" of depth to clear chips. Burning or smoke means the speed is too high or the bit is dull. Use a sacrificial board under through-holes.' },
      { id: 'acrylic', name: 'Acrylic', sfm: 100, kind: 'plastic', note: 'Slow speed, light feed, and ease off as the bit breaks through, or the sheet will crack. A dubbed (zero-rake) bit or a plastic bit prevents grabbing and chipping.' },
      { id: 'plastics', name: 'ABS, Delrin, HDPE, PC', sfm: 150, kind: 'plastic', note: 'Melting or gummy chips mean the speed is too high. Back out often so heat doesn’t build up.' },
      { id: 'aluminum', name: 'Aluminum', sfm: 250, kind: 'metal', note: 'Use cutting fluid or wax. Peck often; aluminum chips pack into the flutes and can jam the bit.' },
      { id: 'brass', name: 'Brass', sfm: 200, kind: 'metal', note: 'Standard bits tend to grab and pull through. Dub the cutting edges or use a brass bit, and clamp the work firmly.' },
      { id: 'mild', name: 'Mild steel', sfm: 80, kind: 'metal', note: 'Center punch first, use cutting oil, and keep a steady feed.' },
      { id: 'stainless', name: 'Stainless steel', sfm: 40, kind: 'metal', note: 'Center punch first and use cutting oil. Stainless work-hardens if the bit rubs instead of cuts, so don’t let it dwell.' }
    ]
  },

  mill: {
    ref: 'Ch. 16, §16.3',
    min: 60,
    max: 4200,
    lowRange: [60, 500],
    highRange: [500, 4200],
    sizes: ['1/8', '3/16', '1/4', '5/16', '3/8', '1/2', '5/8', '3/4', '1', '1-1/2', '2', '3'],
    materials: [
      { id: 'wood', name: 'Wood', sfm: { hss: 500, carbide: 1000 }, note: 'Most small cutters run at top speed. Clamp wood securely; it can split or crush. Use sharp 2-flute cutters. No cutting fluid; use the vacuum and a dust mask.' },
      { id: 'aluminum', name: 'Aluminum', sfm: { hss: 250, carbide: 600 }, note: 'Use 2- or 3-flute cutters so chips can escape, and use cutting fluid so aluminum doesn’t stick to the cutter.' },
      { id: 'mild', name: 'Mild steel', sfm: { hss: 100, carbide: 250 }, note: 'Use cutting fluid and a steady feed. 4-flute cutters work well.' },
      { id: 'stainless', name: 'Stainless steel', sfm: { hss: 40, carbide: 100 }, note: 'Low speed, steady feed and cutting fluid. Never let the cutter dwell; stainless hardens if the cutter rubs.' }
    ]
  },

  metalLathe: {
    ref: 'Ch. 17, §17.6',
    min: 90,
    max: 1800,
    sizes: ['1/4', '1/2', '3/4', '1', '1-1/2', '2', '3', '4', '6'],
    materials: [
      { id: 'aluminum', name: 'Aluminum (6061)', sfm: { hss: 250, carbide: 600 }, note: 'Can run at top speed on small diameters. If aluminum sticks to the edge, use a sharp tool, a higher speed and cutting oil.' },
      { id: 'mild', name: 'Mild steel (1018)', sfm: { hss: 100, carbide: 250 }, note: 'Cuts well with carbide at a steady feed. Use cutting oil.' },
      { id: 'stainless', name: 'Stainless steel (303, 304)', sfm: { hss: 40, carbide: 100 }, note: 'Low speed, a steady feed that keeps the tool cutting, and cutting oil. Never let the tool dwell.' }
    ],
    // Lever settings for each belt range (Table 17.3)
    ranges: [
      { name: 'Low belt range', speeds: [
        { label: 'L-2', rpm: 90 }, { label: 'L-3', rpm: 135 }, { label: 'L-1', rpm: 205 },
        { label: 'H-2', rpm: 335 }, { label: 'H-3', rpm: 505 }, { label: 'H-1', rpm: 780 }
      ] },
      { name: 'High belt range', speeds: [
        { label: 'L-2', rpm: 205 }, { label: 'L-3', rpm: 308 }, { label: 'L-1', rpm: 475 },
        { label: 'H-2', rpm: 770 }, { label: 'H-3', rpm: 1160 }, { label: 'H-1', rpm: 1800 }
      ] }
    ]
  },

  woodLathe: {
    ref: 'Ch. 15, §15.6',
    rows: [
      { work: 'Roughing any square or out-of-round blank', dia: 'Any', carbide: '1–3', hss: '1–3', sand: 'Do not sand' },
      { work: 'Small spindle work', dia: 'Under 2"', carbide: '4–6', hss: '5–7', sand: '3–5' },
      { work: 'Medium spindle work', dia: '2" to 4"', carbide: '3–5', hss: '4–6', sand: '3–4' },
      { work: 'Small bowls and faceplate work', dia: '4" to 8"', carbide: '2–4', hss: '3–5', sand: '2–3' },
      { work: 'Large bowls and faceplate work', dia: 'Over 8"', carbide: '1–3', hss: '2–3', sand: '1–2' },
      { work: 'Drilling with the Morse taper drill chuck', dia: 'Any', carbide: '2–4', hss: '2–4', sand: '—' }
    ]
  }
};
