import { DataSource } from 'typeorm';

/**
 * Seed des corridors et waypoints — données du cahier des charges section 3.3
 * Coordonnées GPS réelles des villes de passage
 */

interface WaypointDef {
  name: string;
  country_code: string;
  lat: number;
  lon: number;
  is_border: boolean;
}

interface CorridorDef {
  code: string;
  name: string;
  origin_port_unlocode: string;
  destination_city: string;
  total_distance_km: number;
  region: string;
  status: string;
  waypoints: WaypointDef[];
}

export async function seedCorridors(ds: DataSource): Promise<void> {
  const corridors: CorridorDef[] = [
    // ─── COR-01 : Lomé → Ouagadougou ──────────────────────────
    {
      code: 'COR-01',
      name: 'Lomé → Ouagadougou',
      origin_port_unlocode: 'TGLFW',
      destination_city: 'Ouagadougou',
      total_distance_km: 955,
      region: 'WEST_AFRICA',
      status: 'ACTIVE',
      waypoints: [
        { name: 'Lomé (Port)', country_code: 'TG', lat: 6.1319, lon: 1.2855, is_border: false },
        { name: 'Tsévié', country_code: 'TG', lat: 6.4280, lon: 1.2125, is_border: false },
        { name: 'Atakpamé', country_code: 'TG', lat: 7.5270, lon: 1.1220, is_border: false },
        { name: 'Sokodé', country_code: 'TG', lat: 8.9830, lon: 1.1333, is_border: false },
        { name: 'Kara', country_code: 'TG', lat: 9.5510, lon: 1.1860, is_border: false },
        { name: 'Dapaong', country_code: 'TG', lat: 10.8622, lon: 0.2072, is_border: false },
        { name: 'Cinkansé', country_code: 'TG', lat: 11.1000, lon: 0.0167, is_border: true },
        { name: 'Tenkodogo', country_code: 'BF', lat: 11.7800, lon: -0.3700, is_border: false },
        { name: 'Ouagadougou', country_code: 'BF', lat: 12.3714, lon: -1.5197, is_border: false },
      ],
    },
    // ─── COR-02 : Tema → Ouagadougou ──────────────────────────
    {
      code: 'COR-02',
      name: 'Tema → Ouagadougou',
      origin_port_unlocode: 'GHTEM',
      destination_city: 'Ouagadougou',
      total_distance_km: 1050,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Tema (Port)', country_code: 'GH', lat: 5.6315, lon: -0.0174, is_border: false },
        { name: 'Accra', country_code: 'GH', lat: 5.6037, lon: -0.1870, is_border: false },
        { name: 'Kumasi', country_code: 'GH', lat: 6.6885, lon: -1.6244, is_border: false },
        { name: 'Techiman', country_code: 'GH', lat: 7.5833, lon: -1.9333, is_border: false },
        { name: 'Tamale', country_code: 'GH', lat: 9.4007, lon: -0.8393, is_border: false },
        { name: 'Bolgatanga', country_code: 'GH', lat: 10.7856, lon: -0.8514, is_border: false },
        { name: 'Paga', country_code: 'GH', lat: 10.9910, lon: -1.1120, is_border: true },
        { name: 'Ouagadougou', country_code: 'BF', lat: 12.3714, lon: -1.5197, is_border: false },
      ],
    },
    // ─── COR-03 : Abidjan → Ouagadougou ──────────────────────
    {
      code: 'COR-03',
      name: 'Abidjan → Ouagadougou',
      origin_port_unlocode: 'CIABJ',
      destination_city: 'Ouagadougou',
      total_distance_km: 1148,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Abidjan (Port)', country_code: 'CI', lat: 5.2965, lon: -3.9618, is_border: false },
        { name: 'Yamoussoukro', country_code: 'CI', lat: 6.8276, lon: -5.2893, is_border: false },
        { name: 'Bouaké', country_code: 'CI', lat: 7.6881, lon: -5.0308, is_border: false },
        { name: 'Ferkessédougou', country_code: 'CI', lat: 9.5932, lon: -5.1946, is_border: false },
        { name: 'Niangoloko', country_code: 'CI', lat: 10.2700, lon: -4.9200, is_border: true },
        { name: 'Bobo-Dioulasso', country_code: 'BF', lat: 11.1771, lon: -4.2979, is_border: false },
        { name: 'Ouagadougou', country_code: 'BF', lat: 12.3714, lon: -1.5197, is_border: false },
      ],
    },
    // ─── COR-04 : Lomé → Niamey ──────────────────────────────
    {
      code: 'COR-04',
      name: 'Lomé → Niamey',
      origin_port_unlocode: 'TGLFW',
      destination_city: 'Niamey',
      total_distance_km: 1540,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Lomé (Port)', country_code: 'TG', lat: 6.1319, lon: 1.2855, is_border: false },
        { name: 'Tsévié', country_code: 'TG', lat: 6.4280, lon: 1.2125, is_border: false },
        { name: 'Atakpamé', country_code: 'TG', lat: 7.5270, lon: 1.1220, is_border: false },
        { name: 'Sokodé', country_code: 'TG', lat: 8.9830, lon: 1.1333, is_border: false },
        { name: 'Kara', country_code: 'TG', lat: 9.5510, lon: 1.1860, is_border: false },
        { name: 'Dapaong', country_code: 'TG', lat: 10.8622, lon: 0.2072, is_border: false },
        { name: 'Cinkansé', country_code: 'TG', lat: 11.1000, lon: 0.0167, is_border: true },
        { name: 'Ouagadougou', country_code: 'BF', lat: 12.3714, lon: -1.5197, is_border: false },
        { name: 'Fada N\'Gourma', country_code: 'BF', lat: 12.0600, lon: 0.3500, is_border: false },
        { name: 'Kantchari', country_code: 'BF', lat: 12.4700, lon: 1.5100, is_border: true },
        { name: 'Niamey', country_code: 'NE', lat: 13.5127, lon: 2.1128, is_border: false },
      ],
    },
    // ─── COR-05 : Cotonou → Niamey ──────────────────────────
    {
      code: 'COR-05',
      name: 'Cotonou → Niamey',
      origin_port_unlocode: 'BJCOO',
      destination_city: 'Niamey',
      total_distance_km: 1060,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Cotonou (Port)', country_code: 'BJ', lat: 6.3503, lon: 2.4233, is_border: false },
        { name: 'Bohicon', country_code: 'BJ', lat: 7.1667, lon: 2.0667, is_border: false },
        { name: 'Parakou', country_code: 'BJ', lat: 9.3372, lon: 2.6303, is_border: false },
        { name: 'Malanville', country_code: 'BJ', lat: 11.8700, lon: 3.3900, is_border: true },
        { name: 'Dosso', country_code: 'NE', lat: 13.0493, lon: 3.1938, is_border: false },
        { name: 'Niamey', country_code: 'NE', lat: 13.5127, lon: 2.1128, is_border: false },
      ],
    },
    // ─── COR-06 : Abidjan → Bamako ──────────────────────────
    {
      code: 'COR-06',
      name: 'Abidjan → Bamako',
      origin_port_unlocode: 'CIABJ',
      destination_city: 'Bamako',
      total_distance_km: 1200,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Abidjan (Port)', country_code: 'CI', lat: 5.2965, lon: -3.9618, is_border: false },
        { name: 'Bouaké', country_code: 'CI', lat: 7.6881, lon: -5.0308, is_border: false },
        { name: 'Ferkessédougou', country_code: 'CI', lat: 9.5932, lon: -5.1946, is_border: false },
        { name: 'Zégoua', country_code: 'CI', lat: 10.5500, lon: -5.8300, is_border: true },
        { name: 'Sikasso', country_code: 'ML', lat: 11.3175, lon: -5.6664, is_border: false },
        { name: 'Bamako', country_code: 'ML', lat: 12.6392, lon: -8.0029, is_border: false },
      ],
    },
    // ─── COR-07 : Dakar → Bamako ────────────────────────────
    {
      code: 'COR-07',
      name: 'Dakar → Bamako',
      origin_port_unlocode: 'SNDKR',
      destination_city: 'Bamako',
      total_distance_km: 1350,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Dakar (Port)', country_code: 'SN', lat: 14.6760, lon: -17.4240, is_border: false },
        { name: 'Tambacounda', country_code: 'SN', lat: 13.7710, lon: -13.6670, is_border: false },
        { name: 'Kidira', country_code: 'SN', lat: 14.4530, lon: -12.2170, is_border: true },
        { name: 'Kayes', country_code: 'ML', lat: 14.4410, lon: -11.4410, is_border: false },
        { name: 'Bamako', country_code: 'ML', lat: 12.6392, lon: -8.0029, is_border: false },
      ],
    },
    // ─── COR-08 : Abidjan → Lagos (côtier) ──────────────────
    {
      code: 'COR-08',
      name: 'Abidjan → Lagos (côtier)',
      origin_port_unlocode: 'CIABJ',
      destination_city: 'Lagos',
      total_distance_km: 1028,
      region: 'WEST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Abidjan', country_code: 'CI', lat: 5.2965, lon: -3.9618, is_border: false },
        { name: 'Aboisso', country_code: 'CI', lat: 5.4685, lon: -3.2064, is_border: false },
        { name: 'Elubo/Aflao', country_code: 'GH', lat: 5.8600, lon: 1.1900, is_border: true },
        { name: 'Accra', country_code: 'GH', lat: 5.6037, lon: -0.1870, is_border: false },
        { name: 'Lomé', country_code: 'TG', lat: 6.1319, lon: 1.2855, is_border: false },
        { name: 'Cotonou', country_code: 'BJ', lat: 6.3503, lon: 2.4233, is_border: false },
        { name: 'Lagos', country_code: 'NG', lat: 6.4541, lon: 3.3947, is_border: false },
      ],
    },

    // ═══════════════════════════════════════════════════════════
    // AFRIQUE DE L'EST
    // ═══════════════════════════════════════════════════════════

    // ─── COR-09 : Mombasa → Kampala (Northern Corridor) ─────
    {
      code: 'COR-09',
      name: 'Mombasa → Kampala',
      origin_port_unlocode: 'KEMBA',
      destination_city: 'Kampala',
      total_distance_km: 1150,
      region: 'EAST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Mombasa (Port)', country_code: 'KE', lat: -4.0435, lon: 39.6682, is_border: false },
        { name: 'Voi', country_code: 'KE', lat: -3.3936, lon: 38.5561, is_border: false },
        { name: 'Nairobi', country_code: 'KE', lat: -1.2921, lon: 36.8219, is_border: false },
        { name: 'Nakuru', country_code: 'KE', lat: -0.3031, lon: 36.0800, is_border: false },
        { name: 'Eldoret', country_code: 'KE', lat: 0.5143, lon: 35.2698, is_border: false },
        { name: 'Malaba', country_code: 'KE', lat: 0.6367, lon: 34.2833, is_border: true },
        { name: 'Jinja', country_code: 'UG', lat: 0.4244, lon: 33.2041, is_border: false },
        { name: 'Kampala', country_code: 'UG', lat: 0.3476, lon: 32.5825, is_border: false },
      ],
    },
    // ─── COR-10 : Mombasa → Kigali ──────────────────────────
    {
      code: 'COR-10',
      name: 'Mombasa → Kigali',
      origin_port_unlocode: 'KEMBA',
      destination_city: 'Kigali',
      total_distance_km: 1700,
      region: 'EAST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Mombasa (Port)', country_code: 'KE', lat: -4.0435, lon: 39.6682, is_border: false },
        { name: 'Nairobi', country_code: 'KE', lat: -1.2921, lon: 36.8219, is_border: false },
        { name: 'Malaba', country_code: 'KE', lat: 0.6367, lon: 34.2833, is_border: true },
        { name: 'Kampala', country_code: 'UG', lat: 0.3476, lon: 32.5825, is_border: false },
        { name: 'Gatuna', country_code: 'UG', lat: -1.2800, lon: 29.6900, is_border: true },
        { name: 'Kigali', country_code: 'RW', lat: -1.9706, lon: 30.1044, is_border: false },
      ],
    },
    // ─── COR-11 : Dar es Salaam → Lusaka ────────────────────
    {
      code: 'COR-11',
      name: 'Dar es Salaam → Lusaka',
      origin_port_unlocode: 'TZDAR',
      destination_city: 'Lusaka',
      total_distance_km: 1850,
      region: 'EAST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Dar es Salaam (Port)', country_code: 'TZ', lat: -6.8160, lon: 39.2900, is_border: false },
        { name: 'Morogoro', country_code: 'TZ', lat: -6.8210, lon: 37.6614, is_border: false },
        { name: 'Iringa', country_code: 'TZ', lat: -7.7700, lon: 35.6900, is_border: false },
        { name: 'Mbeya', country_code: 'TZ', lat: -8.9000, lon: 33.4500, is_border: false },
        { name: 'Tunduma', country_code: 'TZ', lat: -9.3000, lon: 32.7700, is_border: true },
        { name: 'Mpika', country_code: 'ZM', lat: -11.8311, lon: 31.4567, is_border: false },
        { name: 'Kapiri Mposhi', country_code: 'ZM', lat: -14.9700, lon: 28.6800, is_border: false },
        { name: 'Lusaka', country_code: 'ZM', lat: -15.3875, lon: 28.3228, is_border: false },
      ],
    },
    // ─── COR-12 : Djibouti → Addis Abeba ───────────────────
    {
      code: 'COR-12',
      name: 'Djibouti → Addis Abeba',
      origin_port_unlocode: 'DJJIB',
      destination_city: 'Addis Abeba',
      total_distance_km: 900,
      region: 'EAST_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Djibouti (Port)', country_code: 'DJ', lat: 11.5950, lon: 43.1450, is_border: false },
        { name: 'Ali Sabieh', country_code: 'DJ', lat: 11.1550, lon: 42.7130, is_border: false },
        { name: 'Dire Dawa', country_code: 'ET', lat: 9.6000, lon: 41.8500, is_border: true },
        { name: 'Adama', country_code: 'ET', lat: 8.5400, lon: 39.2700, is_border: false },
        { name: 'Addis Abeba', country_code: 'ET', lat: 9.0250, lon: 38.7469, is_border: false },
      ],
    },

    // ═══════════════════════════════════════════════════════════
    // AFRIQUE CENTRALE
    // ═══════════════════════════════════════════════════════════

    // ─── COR-13 : Douala → N'Djamena ───────────────────────
    {
      code: 'COR-13',
      name: 'Douala → N\'Djamena',
      origin_port_unlocode: 'CMDLA',
      destination_city: 'N\'Djamena',
      total_distance_km: 1900,
      region: 'CENTRAL_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Douala (Port)', country_code: 'CM', lat: 4.0470, lon: 9.6920, is_border: false },
        { name: 'Yaoundé', country_code: 'CM', lat: 3.8480, lon: 11.5021, is_border: false },
        { name: 'Bertoua', country_code: 'CM', lat: 4.5775, lon: 13.6847, is_border: false },
        { name: 'Garoua-Boulaï', country_code: 'CM', lat: 5.8900, lon: 14.5500, is_border: false },
        { name: 'Ngaoundéré', country_code: 'CM', lat: 7.3167, lon: 13.5833, is_border: false },
        { name: 'Garoua', country_code: 'CM', lat: 9.3000, lon: 13.4000, is_border: false },
        { name: 'Kousseri', country_code: 'CM', lat: 12.0770, lon: 15.0300, is_border: true },
        { name: 'N\'Djamena', country_code: 'TD', lat: 12.1348, lon: 15.0557, is_border: false },
      ],
    },
    // ─── COR-14 : Pointe-Noire → Brazzaville → Kinshasa ────
    {
      code: 'COR-14',
      name: 'Pointe-Noire → Kinshasa',
      origin_port_unlocode: 'CGPNR',
      destination_city: 'Kinshasa',
      total_distance_km: 510,
      region: 'CENTRAL_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Pointe-Noire (Port)', country_code: 'CG', lat: -4.7833, lon: 11.8500, is_border: false },
        { name: 'Dolisie', country_code: 'CG', lat: -4.1986, lon: 12.6706, is_border: false },
        { name: 'Brazzaville', country_code: 'CG', lat: -4.2634, lon: 15.2429, is_border: false },
        { name: 'Kinshasa', country_code: 'CD', lat: -4.3250, lon: 15.3222, is_border: true },
      ],
    },

    // ═══════════════════════════════════════════════════════════
    // AFRIQUE AUSTRALE
    // ═══════════════════════════════════════════════════════════

    // ─── COR-15 : Durban → Johannesburg → Lusaka ────────────
    {
      code: 'COR-15',
      name: 'Durban → Lusaka',
      origin_port_unlocode: 'ZADUR',
      destination_city: 'Lusaka',
      total_distance_km: 2500,
      region: 'SOUTHERN_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Durban (Port)', country_code: 'ZA', lat: -29.8587, lon: 31.0218, is_border: false },
        { name: 'Johannesburg', country_code: 'ZA', lat: -26.2041, lon: 28.0473, is_border: false },
        { name: 'Pretoria', country_code: 'ZA', lat: -25.7479, lon: 28.2293, is_border: false },
        { name: 'Beitbridge', country_code: 'ZA', lat: -22.2167, lon: 30.0000, is_border: true },
        { name: 'Harare', country_code: 'ZW', lat: -17.8252, lon: 31.0335, is_border: false },
        { name: 'Chirundu', country_code: 'ZW', lat: -15.9833, lon: 28.8500, is_border: true },
        { name: 'Lusaka', country_code: 'ZM', lat: -15.3875, lon: 28.3228, is_border: false },
      ],
    },
    // ─── COR-16 : Beira → Harare ────────────────────────────
    {
      code: 'COR-16',
      name: 'Beira → Harare',
      origin_port_unlocode: 'MZBEW',
      destination_city: 'Harare',
      total_distance_km: 590,
      region: 'SOUTHERN_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Beira (Port)', country_code: 'MZ', lat: -19.8280, lon: 34.8700, is_border: false },
        { name: 'Chimoio', country_code: 'MZ', lat: -19.1164, lon: 33.4833, is_border: false },
        { name: 'Machipanda', country_code: 'MZ', lat: -19.0600, lon: 33.0700, is_border: true },
        { name: 'Mutare', country_code: 'ZW', lat: -18.9707, lon: 32.6709, is_border: false },
        { name: 'Harare', country_code: 'ZW', lat: -17.8252, lon: 31.0335, is_border: false },
      ],
    },
    // ─── COR-17 : Maputo → Johannesburg ─────────────────────
    {
      code: 'COR-17',
      name: 'Maputo → Johannesburg',
      origin_port_unlocode: 'MZMPM',
      destination_city: 'Johannesburg',
      total_distance_km: 590,
      region: 'SOUTHERN_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Maputo (Port)', country_code: 'MZ', lat: -25.9667, lon: 32.5833, is_border: false },
        { name: 'Ressano Garcia', country_code: 'MZ', lat: -25.4333, lon: 31.9833, is_border: true },
        { name: 'Nelspruit', country_code: 'ZA', lat: -25.4745, lon: 30.9703, is_border: false },
        { name: 'Johannesburg', country_code: 'ZA', lat: -26.2041, lon: 28.0473, is_border: false },
      ],
    },
    // ─── COR-18 : Lobito → Lusaka (Lobito Corridor) ────────
    {
      code: 'COR-18',
      name: 'Lobito → Lusaka',
      origin_port_unlocode: 'AOLOB',
      destination_city: 'Lusaka',
      total_distance_km: 2600,
      region: 'SOUTHERN_AFRICA',
      status: 'PLANNED',
      waypoints: [
        { name: 'Lobito (Port)', country_code: 'AO', lat: -12.3456, lon: 13.5456, is_border: false },
        { name: 'Huambo', country_code: 'AO', lat: -12.7761, lon: 15.7317, is_border: false },
        { name: 'Luena', country_code: 'AO', lat: -11.7833, lon: 19.9167, is_border: false },
        { name: 'Dilolo', country_code: 'AO', lat: -10.6800, lon: 22.3300, is_border: true },
        { name: 'Kolwezi', country_code: 'CD', lat: -10.7167, lon: 25.4667, is_border: false },
        { name: 'Lubumbashi', country_code: 'CD', lat: -11.6876, lon: 27.5026, is_border: false },
        { name: 'Kasumbalesa', country_code: 'CD', lat: -12.6000, lon: 28.5167, is_border: true },
        { name: 'Lusaka', country_code: 'ZM', lat: -15.3875, lon: 28.3228, is_border: false },
      ],
    },
  ];

  for (const c of corridors) {
    // Vérifier si le corridor existe déjà
    const existing = await ds.query(
      `SELECT id FROM corridors WHERE code = $1`,
      [c.code],
    );
    if (existing.length) continue;

    // Récupérer le port d'origine
    const port = await ds.query(
      `SELECT id FROM ports WHERE unlocode = $1`,
      [c.origin_port_unlocode],
    );

    // Récupérer le premier terminal du port
    let terminalId = null;
    if (port.length) {
      const terminal = await ds.query(
        `SELECT id FROM terminals WHERE port_id = $1 AND terminal_type = 'CONTAINER' LIMIT 1`,
        [port[0].id],
      );
      if (terminal.length) terminalId = terminal[0].id;
    }

    // Insérer le corridor
    const result = await ds.query(
      `INSERT INTO corridors (code, name, origin_port_id, origin_terminal_id, destination_city, total_distance_km, region, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        c.code, c.name,
        port.length ? port[0].id : null,
        terminalId,
        c.destination_city, c.total_distance_km,
        c.region, c.status,
      ],
    );

    const corridorId = result[0].id;

    // Insérer les waypoints
    for (let i = 0; i < c.waypoints.length; i++) {
      const wp = c.waypoints[i];
      await ds.query(
        `INSERT INTO corridor_waypoints (corridor_id, name, country_code, position, is_border, sequence_order)
         VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326), $6, $7)`,
        [corridorId, wp.name, wp.country_code, wp.lon, wp.lat, wp.is_border, i],
      );
    }
  }

  console.log(`[SEED] ${corridors.length} corridors seeded with waypoints`);
}
