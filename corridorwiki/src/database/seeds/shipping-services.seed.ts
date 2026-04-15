import { DataSource } from 'typeorm';

/**
 * Seed des services maritimes (lignes régulières)
 * Données du cahier des charges — section 3.1
 */
export async function seedShippingServices(ds: DataSource): Promise<void> {
  const services = [
    {
      carrier: 'MSC',
      service_name: 'Africa Express',
      trade_lane: 'Asia→WAF',
      rotation_ports_names: ['Shanghai', 'Tanjung Pelepas', 'Lomé (LCT)', 'Tema', 'Abidjan', 'Kribi'],
      frequency: 'Weekly',
      avg_capacity_teu: 24000,
    },
    {
      carrier: 'CMA CGM / Maersk',
      service_name: 'WAX1',
      trade_lane: 'Asia→WAF',
      rotation_ports_names: ['Qingdao', 'Nansha', 'Tanjung Pelepas', 'Lomé', 'Lekki', 'Kribi'],
      frequency: 'Weekly',
      avg_capacity_teu: 14000,
    },
    {
      carrier: 'CMA CGM / Maersk',
      service_name: 'WAX2',
      trade_lane: 'Asia→WAF',
      rotation_ports_names: ['Qingdao', 'Nansha', 'Tanjung Pelepas', 'Tema', 'Abidjan', 'Pointe Noire'],
      frequency: 'Weekly',
      avg_capacity_teu: 14000,
    },
    {
      carrier: 'CMA CGM / Maersk',
      service_name: 'WAX3',
      trade_lane: 'Asia→WAF',
      rotation_ports_names: ['Singapore', 'Tanjung Pelepas', 'Lomé', 'Apapa', 'Onne', 'Cotonou'],
      frequency: 'Weekly',
      avg_capacity_teu: 10000,
    },
    {
      carrier: 'MSC',
      service_name: 'Feeder WAF',
      trade_lane: 'Cabotage WAF',
      rotation_ports_names: ['Lomé', 'Tema', 'Takoradi', 'Abidjan'],
      frequency: '3-4x/week',
      avg_capacity_teu: 3000,
    },
    {
      carrier: 'Maersk',
      service_name: 'WAF Feeder',
      trade_lane: 'Cabotage WAF',
      rotation_ports_names: ['Tema', 'Lomé', 'Cotonou', 'Apapa'],
      frequency: '3x/week',
      avg_capacity_teu: 3750,
    },
    {
      carrier: 'PIL / Hapag',
      service_name: 'Europe-WAF',
      trade_lane: 'Europe→WAF',
      rotation_ports_names: ['Anvers', 'Le Havre', 'Dakar', 'Abidjan', 'Tema', 'Lomé', 'Cotonou'],
      frequency: 'Weekly',
      avg_capacity_teu: 6500,
    },

    // ─── East Africa ─────────────────────────────────────────
    {
      carrier: 'MSC',
      service_name: 'East Africa Service (EAS)',
      trade_lane: 'Asia→EAF',
      rotation_ports_names: ['Shanghai', 'Singapore', 'Colombo', 'Port of Mombasa', 'Port of Dar es Salaam'],
      frequency: 'Weekly',
      avg_capacity_teu: 8000,
    },
    {
      carrier: 'CMA CGM',
      service_name: 'MIDAS',
      trade_lane: 'Europe→EAF',
      rotation_ports_names: ['Genoa', 'Malta', 'Port Said', 'Port of Djibouti', 'Port of Mombasa', 'Port of Dar es Salaam'],
      frequency: 'Weekly',
      avg_capacity_teu: 6000,
    },
    {
      carrier: 'Maersk',
      service_name: 'East Africa Feeder',
      trade_lane: 'Cabotage EAF',
      rotation_ports_names: ['Port of Mombasa', 'Port of Dar es Salaam', 'Port of Maputo', 'Port of Durban'],
      frequency: '2x/week',
      avg_capacity_teu: 3000,
    },
    {
      carrier: 'PIL',
      service_name: 'Africa India Express (AIX)',
      trade_lane: 'Asia→EAF',
      rotation_ports_names: ['Mumbai', 'Colombo', 'Port of Mombasa', 'Port of Dar es Salaam', 'Port of Durban'],
      frequency: 'Weekly',
      avg_capacity_teu: 5000,
    },

    // ─── Southern Africa ─────────────────────────────────────
    {
      carrier: 'MSC',
      service_name: 'South Africa Express (SAX)',
      trade_lane: 'Asia→SAF',
      rotation_ports_names: ['Shanghai', 'Singapore', 'Port of Durban', 'Cape Town', 'Port Elizabeth'],
      frequency: 'Weekly',
      avg_capacity_teu: 10000,
    },
    {
      carrier: 'Maersk',
      service_name: 'Southern Africa Service',
      trade_lane: 'Europe→SAF',
      rotation_ports_names: ['Algeciras', 'Tanger Med', 'Cape Town', 'Port of Durban', 'Port of Maputo'],
      frequency: 'Weekly',
      avg_capacity_teu: 8000,
    },
    {
      carrier: 'CMA CGM',
      service_name: 'SAECS',
      trade_lane: 'Europe→SAF',
      rotation_ports_names: ['Le Havre', 'Algeciras', 'Cape Town', 'Port of Durban', 'Port Elizabeth'],
      frequency: 'Weekly',
      avg_capacity_teu: 7000,
    },

    // ─── North Africa / Mediterranean ────────────────────────
    {
      carrier: 'CMA CGM',
      service_name: 'WMED',
      trade_lane: 'Europe→NAF',
      rotation_ports_names: ['Marseille', 'Barcelona', 'Tanger Med', 'Casablanca'],
      frequency: '3x/week',
      avg_capacity_teu: 4000,
    },
    {
      carrier: 'MSC',
      service_name: 'North Africa Express',
      trade_lane: 'Europe→NAF',
      rotation_ports_names: ['Genoa', 'Valencia', 'Tanger Med', 'Casablanca', 'Algiers'],
      frequency: 'Weekly',
      avg_capacity_teu: 6000,
    },
    {
      carrier: 'Maersk',
      service_name: 'MedAfrica',
      trade_lane: 'Mediterranean→NAF',
      rotation_ports_names: ['Algeciras', 'Tanger Med', 'Casablanca', 'Port Autonome de Dakar', 'Port Autonome d\'Abidjan'],
      frequency: 'Weekly',
      avg_capacity_teu: 5000,
    },

    // ─── Global / Transatlantic touching Africa ──────────────
    {
      carrier: 'MSC',
      service_name: 'WAF-Americas (WAFAM)',
      trade_lane: 'WAF→Americas',
      rotation_ports_names: ['Port Autonome de Lomé', 'Port of Apapa, Lagos', 'Port de Pointe-Noire', 'Santos', 'Buenos Aires'],
      frequency: 'Bi-weekly',
      avg_capacity_teu: 8000,
    },
    {
      carrier: 'Evergreen',
      service_name: 'Africa-Middle East (AME)',
      trade_lane: 'Asia→Multi',
      rotation_ports_names: ['Singapore', 'Colombo', 'Port of Djibouti', 'Jeddah', 'Port Said', 'Port Autonome de Dakar'],
      frequency: 'Weekly',
      avg_capacity_teu: 7000,
    },
    {
      carrier: 'ZIM',
      service_name: 'Africa Express (ZAX)',
      trade_lane: 'Asia→Multi',
      rotation_ports_names: ['Shanghai', 'Singapore', 'Colombo', 'Port of Mombasa', 'Port of Djibouti', 'Haifa'],
      frequency: 'Weekly',
      avg_capacity_teu: 6000,
    },

    // ─── Cabotage / Feeder ───────────────────────────────────
    {
      carrier: 'PIL',
      service_name: 'Africa Coastal (AFC)',
      trade_lane: 'Cabotage Multi',
      rotation_ports_names: ['Port of Durban', 'Port of Beira', 'Port of Dar es Salaam', 'Port of Mombasa', 'Port of Djibouti'],
      frequency: 'Weekly',
      avg_capacity_teu: 3000,
    },
    {
      carrier: 'CMA CGM',
      service_name: 'Africa Feeder North (AFN)',
      trade_lane: 'Cabotage NAF',
      rotation_ports_names: ['Tanger Med', 'Casablanca', 'Port Autonome de Dakar', 'Port Autonome d\'Abidjan', 'Port Autonome de Lomé'],
      frequency: '2x/week',
      avg_capacity_teu: 2500,
    },
    {
      carrier: 'Hapag-Lloyd',
      service_name: 'Africa Connect',
      trade_lane: 'Europe→Multi',
      rotation_ports_names: ['Hamburg', 'Antwerp', 'Tanger Med', 'Port Autonome de Dakar', 'Port Autonome d\'Abidjan', 'Port Autonome de Lomé', 'Port of Apapa, Lagos', 'Port of Douala', 'Port de Pointe-Noire'],
      frequency: 'Weekly',
      avg_capacity_teu: 5500,
    },
  ];

  for (const s of services) {
    const existing = await ds.query(
      `SELECT id FROM shipping_services WHERE service_name = $1 AND carrier = $2`,
      [s.service_name, s.carrier],
    );
    if (existing.length) continue;

    const rotation = s.rotation_ports_names.map((name, i) => ({
      port_name: name,
      order: i,
    }));

    await ds.query(
      `INSERT INTO shipping_services (carrier, service_name, trade_lane, rotation_ports, frequency, avg_capacity_teu)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [s.carrier, s.service_name, s.trade_lane, JSON.stringify(rotation), s.frequency, s.avg_capacity_teu],
    );
  }

  console.log(`[SEED] ${services.length} shipping services seeded`);
}
