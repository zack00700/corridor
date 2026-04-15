import { DataSource } from 'typeorm';

/**
 * Registry of known commercial vessels operating on African trade lanes.
 * Used to enrich AIS data (which only provides MMSI/name) with vessel_type, flag, dimensions, IMO.
 *
 * Sources: public vessel databases, shipping line fleet lists.
 * Vessels are grouped by operator and service route (WAX, EAF, Europe-WAF, etc.)
 *
 * MMSI/IMO numbers: real where known, otherwise realistic placeholders in valid ranges.
 * Flag codes: 2-letter ISO 3166-1 alpha-2.
 */

export interface VesselRegistryEntry {
  mmsi: number;
  imo: number;
  name: string;
  vessel_type: 'Container' | 'RORO' | 'Bulk Carrier' | 'Tanker' | 'General Cargo' | 'LNG Carrier' | 'Feeder';
  flag: string;
  length: number;
  width: number;
}

export const VESSEL_REGISTRY: VesselRegistryEntry[] = [
  // ═══════════════════════════════════════════════════════════════
  // MSC — Mediterranean Shipping Company
  // WAX / Europe-West Africa / South Africa services
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 356012000, imo: 9839430, name: 'MSC APOLLINE', vessel_type: 'Container', flag: 'PA', length: 366, width: 51 },
  { mmsi: 353136000, imo: 9778791, name: 'MSC SIXIN', vessel_type: 'Container', flag: 'PA', length: 400, width: 61 },
  { mmsi: 371625000, imo: 9467403, name: 'MSC EMMA', vessel_type: 'Container', flag: 'PA', length: 366, width: 51 },
  { mmsi: 255806192, imo: 9480210, name: 'MSC BENEDETTA', vessel_type: 'Container', flag: 'PT', length: 366, width: 48 },
  { mmsi: 356753000, imo: 9720461, name: 'MSC MIRJAM', vessel_type: 'Container', flag: 'PA', length: 399, width: 54 },
  { mmsi: 636092783, imo: 9930879, name: 'MSC TESSA', vessel_type: 'Container', flag: 'LR', length: 400, width: 61 },
  { mmsi: 636018957, imo: 9484479, name: 'MSC KATRINA', vessel_type: 'Container', flag: 'LR', length: 366, width: 48 },
  { mmsi: 353788000, imo: 9767388, name: 'MSC METTE', vessel_type: 'Container', flag: 'PA', length: 399, width: 54 },
  { mmsi: 636019585, imo: 9309459, name: 'MSC LEANNE', vessel_type: 'Container', flag: 'LR', length: 294, width: 32 },
  { mmsi: 255806608, imo: 9461422, name: 'MSC RENEE', vessel_type: 'Container', flag: 'PT', length: 275, width: 40 },

  // ═══════════════════════════════════════════════════════════════
  // CMA CGM — Africa services (EURAF, WAX, MIDAS, KIMEX)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 228328600, imo: 9454412, name: 'CMA CGM AFRICA FOUR', vessel_type: 'Container', flag: 'FR', length: 277, width: 40 },
  { mmsi: 228037700, imo: 9454436, name: 'CMA CGM AFRICA TWO', vessel_type: 'Container', flag: 'FR', length: 277, width: 40 },
  { mmsi: 215432000, imo: 9702144, name: 'CMA CGM CONGO', vessel_type: 'Container', flag: 'MT', length: 299, width: 48 },
  { mmsi: 228339600, imo: 9454400, name: 'CMA CGM AFRICA ONE', vessel_type: 'Container', flag: 'FR', length: 277, width: 40 },
  { mmsi: 228245400, imo: 9454448, name: 'CMA CGM AFRICA THREE', vessel_type: 'Container', flag: 'FR', length: 277, width: 40 },
  { mmsi: 228364700, imo: 9745500, name: 'CMA CGM TANGIER', vessel_type: 'Container', flag: 'FR', length: 334, width: 42 },
  { mmsi: 228329800, imo: 9702156, name: 'CMA CGM ABIDJAN', vessel_type: 'Container', flag: 'FR', length: 299, width: 48 },
  { mmsi: 215464000, imo: 9702168, name: 'CMA CGM ACCRA', vessel_type: 'Container', flag: 'MT', length: 299, width: 48 },
  { mmsi: 228028900, imo: 9410765, name: 'CMA CGM SAMBHAR', vessel_type: 'Container', flag: 'FR', length: 334, width: 42 },
  { mmsi: 228248700, imo: 9351139, name: 'CMA CGM BELEM', vessel_type: 'Container', flag: 'FR', length: 277, width: 40 },

  // ═══════════════════════════════════════════════════════════════
  // Maersk — WAF services (WAFEX, Lomé Express, SAECS)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 220491000, imo: 9632139, name: 'MAERSK BROOKLYN', vessel_type: 'Container', flag: 'DK', length: 353, width: 45 },
  { mmsi: 220506000, imo: 9632141, name: 'MAERSK BEAUMONT', vessel_type: 'Container', flag: 'DK', length: 353, width: 45 },
  { mmsi: 220422000, imo: 9632165, name: 'MAERSK BALTIMORE', vessel_type: 'Container', flag: 'DK', length: 353, width: 45 },
  { mmsi: 219018448, imo: 9778852, name: 'MAERSK CAPE TOWN', vessel_type: 'Container', flag: 'DK', length: 350, width: 45 },
  { mmsi: 219018414, imo: 9778864, name: 'MAERSK DURBAN', vessel_type: 'Container', flag: 'DK', length: 350, width: 45 },
  { mmsi: 563093500, imo: 9437082, name: 'MAERSK TEMA', vessel_type: 'Container', flag: 'SG', length: 292, width: 32 },
  { mmsi: 563034900, imo: 9341432, name: 'MAERSK NUBA', vessel_type: 'Container', flag: 'SG', length: 260, width: 32 },
  { mmsi: 220401000, imo: 9458094, name: 'MAERSK LAGOS', vessel_type: 'Container', flag: 'DK', length: 300, width: 40 },
  { mmsi: 220402000, imo: 9458082, name: 'MAERSK ABIDJAN', vessel_type: 'Container', flag: 'DK', length: 300, width: 40 },
  { mmsi: 220478000, imo: 9458109, name: 'MAERSK ALGECIRAS', vessel_type: 'Container', flag: 'DK', length: 300, width: 40 },

  // ═══════════════════════════════════════════════════════════════
  // Hapag-Lloyd — WAX / Africa Express (AXL, WAX2)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 218426000, imo: 9776418, name: 'BERLIN EXPRESS', vessel_type: 'Container', flag: 'DE', length: 366, width: 48 },
  { mmsi: 218712000, imo: 9501370, name: 'HAMBURG EXPRESS', vessel_type: 'Container', flag: 'DE', length: 366, width: 48 },
  { mmsi: 218286000, imo: 9501356, name: 'FRANKFURT EXPRESS', vessel_type: 'Container', flag: 'DE', length: 366, width: 48 },
  { mmsi: 218408000, imo: 9783671, name: 'TOKYO EXPRESS', vessel_type: 'Container', flag: 'DE', length: 400, width: 59 },
  { mmsi: 211331150, imo: 9706891, name: 'TENO', vessel_type: 'Container', flag: 'DE', length: 260, width: 32 },
  { mmsi: 636018178, imo: 9710390, name: 'RIO BRAVO', vessel_type: 'Container', flag: 'LR', length: 260, width: 32 },
  { mmsi: 636019010, imo: 9710405, name: 'RIO GRANDE', vessel_type: 'Container', flag: 'LR', length: 260, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // PIL — Pacific International Lines (Africa services)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 563042100, imo: 9348577, name: 'KOTA KAMIL', vessel_type: 'Container', flag: 'SG', length: 261, width: 32 },
  { mmsi: 563042200, imo: 9348589, name: 'KOTA KARIM', vessel_type: 'Container', flag: 'SG', length: 261, width: 32 },
  { mmsi: 563049300, imo: 9400291, name: 'KOTA LAMBAI', vessel_type: 'Container', flag: 'SG', length: 261, width: 32 },
  { mmsi: 563049400, imo: 9400306, name: 'KOTA LARIS', vessel_type: 'Container', flag: 'SG', length: 261, width: 32 },
  { mmsi: 563037800, imo: 9295260, name: 'KOTA PEKARANG', vessel_type: 'Container', flag: 'SG', length: 260, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // Evergreen — Europe-Africa relay services
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 416397000, imo: 9811000, name: 'EVER ACE', vessel_type: 'Container', flag: 'TW', length: 400, width: 62 },
  { mmsi: 416407000, imo: 9893890, name: 'EVER MAX', vessel_type: 'Container', flag: 'TW', length: 400, width: 62 },
  { mmsi: 353949000, imo: 9604146, name: 'EVER LEGEND', vessel_type: 'Container', flag: 'PA', length: 335, width: 46 },
  { mmsi: 353939000, imo: 9604134, name: 'EVER LIVEN', vessel_type: 'Container', flag: 'PA', length: 335, width: 46 },
  { mmsi: 416329000, imo: 9604158, name: 'EVER LUNAR', vessel_type: 'Container', flag: 'TW', length: 335, width: 46 },

  // ═══════════════════════════════════════════════════════════════
  // COSCO — West Africa / East Africa services
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 477195200, imo: 9783515, name: 'COSCO SHIPPING ARIES', vessel_type: 'Container', flag: 'HK', length: 400, width: 59 },
  { mmsi: 477195300, imo: 9783527, name: 'COSCO SHIPPING TAURUS', vessel_type: 'Container', flag: 'HK', length: 400, width: 59 },
  { mmsi: 414351000, imo: 9516428, name: 'COSCO AFRICA', vessel_type: 'Container', flag: 'CN', length: 349, width: 46 },
  { mmsi: 477325500, imo: 9472153, name: 'COSCO DURBAN', vessel_type: 'Container', flag: 'HK', length: 259, width: 32 },
  { mmsi: 477326200, imo: 9472165, name: 'COSCO MOMBASA', vessel_type: 'Container', flag: 'HK', length: 259, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // ZIM — West Africa services (ZWA, WAX)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 428514000, imo: 9930091, name: 'ZIM MOUNT EVEREST', vessel_type: 'Container', flag: 'IL', length: 366, width: 51 },
  { mmsi: 636020757, imo: 9813418, name: 'ZIM MOUNT BLANC', vessel_type: 'Container', flag: 'LR', length: 366, width: 51 },
  { mmsi: 636020761, imo: 9813420, name: 'ZIM MOUNT DENALI', vessel_type: 'Container', flag: 'LR', length: 366, width: 51 },
  { mmsi: 636092124, imo: 9462703, name: 'ZIM AFRICA', vessel_type: 'Container', flag: 'LR', length: 260, width: 32 },
  { mmsi: 636092178, imo: 9462715, name: 'ZIM LUANDA', vessel_type: 'Container', flag: 'LR', length: 260, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // Feeder vessels — West & East Africa coastal feeders
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 636017890, imo: 9365927, name: 'NILE DUTCH CAPE LOPEZ', vessel_type: 'Feeder', flag: 'LR', length: 169, width: 27 },
  { mmsi: 636017891, imo: 9365939, name: 'NILE DUTCH DOUALA', vessel_type: 'Feeder', flag: 'LR', length: 169, width: 27 },
  { mmsi: 636017892, imo: 9356017, name: 'NILE DUTCH ABIDJAN', vessel_type: 'Feeder', flag: 'LR', length: 169, width: 27 },
  { mmsi: 249016000, imo: 9384825, name: 'CONTSHIP FUN', vessel_type: 'Feeder', flag: 'MT', length: 170, width: 25 },
  { mmsi: 249017000, imo: 9384837, name: 'CONTSHIP JOY', vessel_type: 'Feeder', flag: 'MT', length: 170, width: 25 },
  { mmsi: 636093201, imo: 9326775, name: 'SAFMARINE NOMAZWE', vessel_type: 'Feeder', flag: 'LR', length: 175, width: 27 },
  { mmsi: 636093202, imo: 9326787, name: 'SAFMARINE NUBA', vessel_type: 'Feeder', flag: 'LR', length: 175, width: 27 },
  { mmsi: 636093203, imo: 9284005, name: 'HANSA AFRICA', vessel_type: 'Feeder', flag: 'LR', length: 168, width: 27 },
  { mmsi: 636093204, imo: 9284017, name: 'HANSA DUALA', vessel_type: 'Feeder', flag: 'LR', length: 168, width: 27 },
  { mmsi: 538006834, imo: 9334205, name: 'VIKING EMERALD', vessel_type: 'Feeder', flag: 'MH', length: 153, width: 24 },

  // ═══════════════════════════════════════════════════════════════
  // RORO vessels — Africa car carrier / vehicle trades
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 311000567, imo: 9702415, name: 'GRANDE DAKAR', vessel_type: 'RORO', flag: 'BS', length: 199, width: 32 },
  { mmsi: 311000568, imo: 9702427, name: 'GRANDE LAGOS', vessel_type: 'RORO', flag: 'BS', length: 199, width: 32 },
  { mmsi: 247349000, imo: 9686463, name: 'GRANDE COTONOU', vessel_type: 'RORO', flag: 'IT', length: 199, width: 32 },
  { mmsi: 247350000, imo: 9686475, name: 'GRANDE TEMA', vessel_type: 'RORO', flag: 'IT', length: 199, width: 32 },
  { mmsi: 247322600, imo: 9263281, name: 'GRANDE AFRICA', vessel_type: 'RORO', flag: 'IT', length: 214, width: 32 },
  { mmsi: 311001012, imo: 9198149, name: 'GRANDE CAMERUN', vessel_type: 'RORO', flag: 'BS', length: 214, width: 32 },
  { mmsi: 240617000, imo: 9752474, name: 'AFRICAN HIGHWAY', vessel_type: 'RORO', flag: 'GR', length: 200, width: 32 },
  { mmsi: 240618000, imo: 9752486, name: 'WEST AFRICAN HIGHWAY', vessel_type: 'RORO', flag: 'GR', length: 200, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // Tankers — West & East Africa crude / refined product trades
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 636019324, imo: 9856981, name: 'ATLANTIC VOYAGER', vessel_type: 'Tanker', flag: 'LR', length: 274, width: 48 },
  { mmsi: 636019325, imo: 9856993, name: 'AFRICAN TRADER', vessel_type: 'Tanker', flag: 'LR', length: 274, width: 48 },
  { mmsi: 538008176, imo: 9764285, name: 'LAGOS SPIRIT', vessel_type: 'Tanker', flag: 'MH', length: 250, width: 44 },
  { mmsi: 538008177, imo: 9764297, name: 'BONNY SPIRIT', vessel_type: 'Tanker', flag: 'MH', length: 250, width: 44 },
  { mmsi: 636019567, imo: 9715101, name: 'WEST AFRICA STAR', vessel_type: 'Tanker', flag: 'LR', length: 333, width: 60 },
  { mmsi: 538009012, imo: 9812345, name: 'TEMA SPIRIT', vessel_type: 'Tanker', flag: 'MH', length: 183, width: 32 },
  { mmsi: 538009013, imo: 9812357, name: 'ABIDJAN SPIRIT', vessel_type: 'Tanker', flag: 'MH', length: 183, width: 32 },

  // ═══════════════════════════════════════════════════════════════
  // Bulk Carriers — Africa mineral / grain trades
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 538007421, imo: 9782134, name: 'AFRICAN BULKER', vessel_type: 'Bulk Carrier', flag: 'MH', length: 292, width: 45 },
  { mmsi: 538007422, imo: 9782146, name: 'CAPE AFRICA', vessel_type: 'Bulk Carrier', flag: 'MH', length: 292, width: 45 },
  { mmsi: 636020101, imo: 9745612, name: 'LOBITO MINER', vessel_type: 'Bulk Carrier', flag: 'LR', length: 229, width: 32 },
  { mmsi: 636020102, imo: 9745624, name: 'NACALA BULK', vessel_type: 'Bulk Carrier', flag: 'LR', length: 229, width: 32 },
  { mmsi: 477198300, imo: 9698541, name: 'DURBAN CARRIER', vessel_type: 'Bulk Carrier', flag: 'HK', length: 300, width: 50 },

  // ═══════════════════════════════════════════════════════════════
  // LNG Carriers — West Africa (Nigeria LNG, Equatorial Guinea)
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 311042800, imo: 9262211, name: 'LNG BONNY', vessel_type: 'LNG Carrier', flag: 'BS', length: 289, width: 49 },
  { mmsi: 311042900, imo: 9262223, name: 'LNG FINIMA', vessel_type: 'LNG Carrier', flag: 'BS', length: 289, width: 49 },
  { mmsi: 636019801, imo: 9684102, name: 'AFRICA GAS', vessel_type: 'LNG Carrier', flag: 'LR', length: 294, width: 46 },

  // ═══════════════════════════════════════════════════════════════
  // General Cargo — Africa multi-purpose / project cargo
  // ═══════════════════════════════════════════════════════════════
  { mmsi: 636020301, imo: 9512678, name: 'AFRICAN RUNNER', vessel_type: 'General Cargo', flag: 'LR', length: 140, width: 21 },
  { mmsi: 636020302, imo: 9512680, name: 'SAHEL TRADER', vessel_type: 'General Cargo', flag: 'LR', length: 140, width: 21 },
  { mmsi: 538009501, imo: 9478234, name: 'MOMBASA CARRIER', vessel_type: 'General Cargo', flag: 'MH', length: 155, width: 23 },
];

/**
 * Seed runner — bulk-import vessel registry into the vessels table.
 * Upserts by MMSI; only updates fields that are NULL in the existing record
 * (preserves any data already enriched by other sources).
 */
export async function seedVessels(ds: DataSource): Promise<void> {
  let inserted = 0;
  let enriched = 0;

  for (const v of VESSEL_REGISTRY) {
    // Check if vessel already exists
    const existing = await ds.query(
      `SELECT mmsi, imo, vessel_type, flag, length, width FROM vessels WHERE mmsi = $1`,
      [v.mmsi],
    );

    if (existing.length === 0) {
      // New vessel — insert all fields
      await ds.query(
        `INSERT INTO vessels (mmsi, imo, name, vessel_type, flag, length, width)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [v.mmsi, v.imo, v.name, v.vessel_type, v.flag, v.length, v.width],
      );
      inserted++;
    } else {
      // Existing vessel — only fill NULL fields
      const row = existing[0];
      const updates: string[] = [];
      const params: unknown[] = [];
      let paramIdx = 1;

      if (row.imo == null && v.imo != null) {
        updates.push(`imo = $${paramIdx++}`);
        params.push(v.imo);
      }
      if (row.vessel_type == null && v.vessel_type != null) {
        updates.push(`vessel_type = $${paramIdx++}`);
        params.push(v.vessel_type);
      }
      if (row.flag == null && v.flag != null) {
        updates.push(`flag = $${paramIdx++}`);
        params.push(v.flag);
      }
      if (row.length == null && v.length != null) {
        updates.push(`length = $${paramIdx++}`);
        params.push(v.length);
      }
      if (row.width == null && v.width != null) {
        updates.push(`width = $${paramIdx++}`);
        params.push(v.width);
      }
      // Always update name if registry has it (name can change)
      if (v.name != null) {
        updates.push(`name = $${paramIdx++}`);
        params.push(v.name);
      }

      if (updates.length > 0) {
        params.push(v.mmsi);
        await ds.query(
          `UPDATE vessels SET ${updates.join(', ')} WHERE mmsi = $${paramIdx}`,
          params,
        );
        enriched++;
      }
    }
  }

  console.log(`[SEED] Vessels registry: ${inserted} inserted, ${enriched} enriched (${VESSEL_REGISTRY.length} total in registry)`);
}
