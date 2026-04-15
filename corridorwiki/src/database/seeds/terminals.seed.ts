import { DataSource } from 'typeorm';

/**
 * Seed des terminaux avec polygones de géofence
 * Les polygones sont des approximations basées sur les images satellite.
 * En production, ils seraient affinés par les opérateurs portuaires.
 */
export async function seedTerminals(ds: DataSource): Promise<void> {
  const terminals = [
    // ─── Lomé ─────────────────────────────────────────────────
    {
      port_unlocode: 'TGLFW',
      name: 'LCT (Lomé Container Terminal)',
      operator: 'TiL (MSC)',
      terminal_type: 'CONTAINER',
      draft_m: 16.6,
      capacity_teu: 2700000,
      num_sts_cranes: 8,
      // Polygone approximatif du terminal LCT
      polygon: [
        [1.2780, 6.1280], [1.2920, 6.1280],
        [1.2920, 6.1340], [1.2780, 6.1340],
      ],
    },
    {
      port_unlocode: 'TGLFW',
      name: 'Terminal Conventionnel Lomé',
      operator: 'Bolloré / Togo Terminal',
      terminal_type: 'GENERAL',
      draft_m: 11.0,
      capacity_teu: null,
      num_sts_cranes: null,
      polygon: [
        [1.2700, 6.1300], [1.2770, 6.1300],
        [1.2770, 6.1360], [1.2700, 6.1360],
      ],
    },
    // ─── Tema ─────────────────────────────────────────────────
    {
      port_unlocode: 'GHTEM',
      name: 'MPS Terminal 3',
      operator: 'APM Terminals / AGL',
      terminal_type: 'CONTAINER',
      draft_m: 16.0,
      capacity_teu: 2000000,
      num_sts_cranes: 8,
      polygon: [
        [-0.0230, 5.6280], [-0.0120, 5.6280],
        [-0.0120, 5.6340], [-0.0230, 5.6340],
      ],
    },
    {
      port_unlocode: 'GHTEM',
      name: 'Tema Terminal 1 & 2',
      operator: 'GPHA',
      terminal_type: 'GENERAL',
      draft_m: 11.5,
      capacity_teu: 800000,
      num_sts_cranes: 4,
      polygon: [
        [-0.0130, 5.6260], [-0.0050, 5.6260],
        [-0.0050, 5.6310], [-0.0130, 5.6310],
      ],
    },
    // ─── Abidjan ──────────────────────────────────────────────
    {
      port_unlocode: 'CIABJ',
      name: 'TC2 (Abidjan Terminal 2)',
      operator: 'APM Terminals',
      terminal_type: 'CONTAINER',
      draft_m: 16.0,
      capacity_teu: 1500000,
      num_sts_cranes: 6,
      polygon: [
        [-3.9680, 5.2930], [-3.9560, 5.2930],
        [-3.9560, 5.2990], [-3.9680, 5.2990],
      ],
    },
    {
      port_unlocode: 'CIABJ',
      name: 'Terminal Conventionnel Abidjan',
      operator: 'Bolloré / AGL',
      terminal_type: 'GENERAL',
      draft_m: 11.0,
      capacity_teu: null,
      num_sts_cranes: null,
      polygon: [
        [-3.9570, 5.2940], [-3.9480, 5.2940],
        [-3.9480, 5.3000], [-3.9570, 5.3000],
      ],
    },
    // ─── Cotonou ──────────────────────────────────────────────
    {
      port_unlocode: 'BJCOO',
      name: 'COMAN (Cotonou)',
      operator: 'Bolloré / ICTSI',
      terminal_type: 'CONTAINER',
      draft_m: 13.0,
      capacity_teu: 600000,
      num_sts_cranes: 4,
      polygon: [
        [2.4180, 6.3470], [2.4290, 6.3470],
        [2.4290, 6.3530], [2.4180, 6.3530],
      ],
    },
    // ─── Dakar ────────────────────────────────────────────────
    {
      port_unlocode: 'SNDKR',
      name: 'DP World Dakar',
      operator: 'DP World',
      terminal_type: 'CONTAINER',
      draft_m: 13.5,
      capacity_teu: 800000,
      num_sts_cranes: 4,
      polygon: [
        [-17.4310, 14.6720], [-17.4180, 14.6720],
        [-17.4180, 14.6790], [-17.4310, 14.6790],
      ],
    },
    // ─── Kribi ────────────────────────────────────────────────
    {
      port_unlocode: 'CMKBI',
      name: 'KCT (Kribi Conteneurs)',
      operator: 'CMA CGM / Bolloré',
      terminal_type: 'CONTAINER',
      draft_m: 15.0,
      capacity_teu: 1000000,
      num_sts_cranes: 4,
      polygon: [
        [9.9010, 2.9310], [9.9130, 2.9310],
        [9.9130, 2.9390], [9.9010, 2.9390],
      ],
    },
    // ─── Lagos Apapa ──────────────────────────────────────────
    {
      port_unlocode: 'NGAPP',
      name: 'APM Terminals Apapa',
      operator: 'APM Terminals',
      terminal_type: 'CONTAINER',
      draft_m: 12.0,
      capacity_teu: 1200000,
      num_sts_cranes: 5,
      polygon: [
        [3.3540, 6.4340], [3.3660, 6.4340],
        [3.3660, 6.4420], [3.3540, 6.4420],
      ],
    },
    // ─── Lekki ────────────────────────────────────────────────
    {
      port_unlocode: 'NGLEK',
      name: 'Lekki Deep Sea Port',
      operator: 'CMA CGM / CHEC',
      terminal_type: 'CONTAINER',
      draft_m: 16.5,
      capacity_teu: 2500000,
      num_sts_cranes: 8,
      polygon: [
        [3.5940, 6.3960], [3.6060, 6.3960],
        [3.6060, 6.4040], [3.5940, 6.4040],
      ],
    },
  ];

  for (const t of terminals) {
    // Récupérer l'ID du port
    const port = await ds.query(
      `SELECT id FROM ports WHERE unlocode = $1`,
      [t.port_unlocode],
    );
    if (!port.length) {
      console.warn(`[SEED] Port ${t.port_unlocode} not found, skipping terminal ${t.name}`);
      continue;
    }

    const existing = await ds.query(
      `SELECT id FROM terminals WHERE name = $1 AND port_id = $2`,
      [t.name, port[0].id],
    );
    if (existing.length) continue;

    // Construire le polygone WKT (fermer le polygone)
    const coords = [...t.polygon, t.polygon[0]]
      .map(([lon, lat]) => `${lon} ${lat}`)
      .join(', ');
    const wkt = `POLYGON((${coords}))`;

    await ds.query(
      `INSERT INTO terminals (port_id, name, operator, geofence_polygon, draft_m, capacity_teu, terminal_type, num_sts_cranes)
       VALUES ($1, $2, $3, ST_GeomFromText($4, 4326), $5, $6, $7, $8)`,
      [port[0].id, t.name, t.operator, wkt, t.draft_m, t.capacity_teu, t.terminal_type, t.num_sts_cranes],
    );
  }

  console.log(`[SEED] ${terminals.length} terminals seeded`);
}
