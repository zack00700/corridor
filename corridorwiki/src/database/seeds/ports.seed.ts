import { DataSource } from 'typeorm';

/**
 * Seed des ports d'Afrique de l'Ouest, de l'Est, Centrale et Australe
 * Coordonnées GPS réelles des ports
 */
export async function seedPorts(ds: DataSource): Promise<void> {
  const ports = [
    // ─── Afrique de l'Ouest ──────────────────────────────────
    {
      name: 'Port Autonome de Lomé',
      unlocode: 'TGLFW',
      country_code: 'TG',
      region: 'WEST_AFRICA',
      lat: 6.1319,
      lon: 1.2855,
      anchorage_radius_nm: 6.0,
    },
    {
      name: 'Port of Tema',
      unlocode: 'GHTEM',
      country_code: 'GH',
      region: 'WEST_AFRICA',
      lat: 5.6315,
      lon: -0.0174,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port Autonome d\'Abidjan',
      unlocode: 'CIABJ',
      country_code: 'CI',
      region: 'WEST_AFRICA',
      lat: 5.2965,
      lon: -3.9618,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port Autonome de Cotonou',
      unlocode: 'BJCOO',
      country_code: 'BJ',
      region: 'WEST_AFRICA',
      lat: 6.3503,
      lon: 2.4233,
      anchorage_radius_nm: 4.0,
    },
    {
      name: 'Port Autonome de Dakar',
      unlocode: 'SNDKR',
      country_code: 'SN',
      region: 'WEST_AFRICA',
      lat: 14.6760,
      lon: -17.4240,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port de Kribi',
      unlocode: 'CMKBI',
      country_code: 'CM',
      region: 'WEST_AFRICA',
      lat: 2.9350,
      lon: 9.9070,
      anchorage_radius_nm: 4.0,
    },
    {
      name: 'Port of Apapa, Lagos',
      unlocode: 'NGAPP',
      country_code: 'NG',
      region: 'WEST_AFRICA',
      lat: 6.4382,
      lon: 3.3597,
      anchorage_radius_nm: 6.0,
    },
    {
      name: 'Lekki Deep Sea Port',
      unlocode: 'NGLEK',
      country_code: 'NG',
      region: 'WEST_AFRICA',
      lat: 6.4000,
      lon: 3.6000,
      anchorage_radius_nm: 5.0,
    },
    // ─── Afrique de l'Est ────────────────────────────────────
    {
      name: 'Port of Mombasa',
      unlocode: 'KEMBA',
      country_code: 'KE',
      region: 'EAST_AFRICA',
      lat: -4.0435,
      lon: 39.6682,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port of Dar es Salaam',
      unlocode: 'TZDAR',
      country_code: 'TZ',
      region: 'EAST_AFRICA',
      lat: -6.8160,
      lon: 39.2900,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port of Djibouti',
      unlocode: 'DJJIB',
      country_code: 'DJ',
      region: 'EAST_AFRICA',
      lat: 11.5950,
      lon: 43.1450,
      anchorage_radius_nm: 5.0,
    },
    // ─── Afrique de l'Est (compléments) ────────────────────────
    {
      name: 'Port of Berbera',
      unlocode: 'SOBBO',
      country_code: 'SO',
      region: 'EAST_AFRICA',
      lat: 10.4390,
      lon: 45.0370,
      anchorage_radius_nm: 4.0,
    },
    // ─── Afrique Centrale ────────────────────────────────────
    {
      name: 'Port of Douala',
      unlocode: 'CMDLA',
      country_code: 'CM',
      region: 'CENTRAL_AFRICA',
      lat: 4.0470,
      lon: 9.6920,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port de Pointe-Noire',
      unlocode: 'CGPNR',
      country_code: 'CG',
      region: 'CENTRAL_AFRICA',
      lat: -4.7833,
      lon: 11.8500,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port de Matadi',
      unlocode: 'CDMAT',
      country_code: 'CD',
      region: 'CENTRAL_AFRICA',
      lat: -5.8167,
      lon: 13.4500,
      anchorage_radius_nm: 3.0,
    },
    // ─── Afrique Australe ────────────────────────────────────
    {
      name: 'Port of Lobito',
      unlocode: 'AOLOB',
      country_code: 'AO',
      region: 'SOUTHERN_AFRICA',
      lat: -12.3456,
      lon: 13.5456,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port of Durban',
      unlocode: 'ZADUR',
      country_code: 'ZA',
      region: 'SOUTHERN_AFRICA',
      lat: -29.8587,
      lon: 31.0218,
      anchorage_radius_nm: 6.0,
    },
    {
      name: 'Port of Nacala',
      unlocode: 'MZNAC',
      country_code: 'MZ',
      region: 'SOUTHERN_AFRICA',
      lat: -14.5654,
      lon: 40.6858,
      anchorage_radius_nm: 4.0,
    },
    {
      name: 'Port of Beira',
      unlocode: 'MZBEW',
      country_code: 'MZ',
      region: 'SOUTHERN_AFRICA',
      lat: -19.8280,
      lon: 34.8700,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port of Maputo',
      unlocode: 'MZMPM',
      country_code: 'MZ',
      region: 'SOUTHERN_AFRICA',
      lat: -25.9667,
      lon: 32.5833,
      anchorage_radius_nm: 5.0,
    },
    // ─── Afrique du Nord ─────────────────────────────────────
    {
      name: 'Tanger Med',
      unlocode: 'MATNG',
      country_code: 'MA',
      region: 'NORTH_AFRICA',
      lat: 35.8833,
      lon: -5.5000,
      anchorage_radius_nm: 5.0,
    },
    {
      name: 'Port of Alexandria',
      unlocode: 'EGALY',
      country_code: 'EG',
      region: 'NORTH_AFRICA',
      lat: 31.1986,
      lon: 29.8791,
      anchorage_radius_nm: 5.0,
    },
  ];

  for (const p of ports) {
    const existing = await ds.query(
      `SELECT id FROM ports WHERE unlocode = $1`,
      [p.unlocode],
    );
    if (existing.length) continue;

    await ds.query(
      `INSERT INTO ports (name, unlocode, country_code, region, position, anchorage_radius_nm)
       VALUES ($1, $2, $3, $4, ST_SetSRID(ST_MakePoint($5, $6), 4326), $7)`,
      [p.name, p.unlocode, p.country_code, p.region, p.lon, p.lat, p.anchorage_radius_nm],
    );
  }

  console.log(`[SEED] ${ports.length} ports seeded`);
}
