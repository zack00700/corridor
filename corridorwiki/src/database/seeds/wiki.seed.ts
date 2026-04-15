import { DataSource } from 'typeorm';

/**
 * Seed des fiches wiki documentaires — 10 catégories MVP
 * Données réalistes pour le corridor Lomé → Ouagadougou (COR-01)
 * et généralisables aux autres corridors WAF.
 */
export async function seedWiki(ds: DataSource): Promise<void> {
  // Récupérer le corridor COR-01
  const corridors = await ds.query(
    `SELECT id, code FROM corridors WHERE code IN ('COR-01', 'COR-02', 'COR-03', 'COR-05')`,
  );

  const cor01 = corridors.find((c: any) => c.code === 'COR-01');
  if (!cor01) {
    console.warn('[SEED] COR-01 not found, skipping wiki seed');
    return;
  }

  const entries = [
    // ─── 1. Cacao ─────────────────────────────────────────────
    {
      commodity_hs_code: '1801',
      commodity_name: 'Cacao (fèves)',
      estimated_cost_usd: 2800,
      estimated_time_h: 72,
      documents_required: [
        { name: 'Connaissement maritime (B/L)', description: 'Bill of Lading original', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat phytosanitaire', description: 'Inspection sanitaire des fèves', issuer: 'Direction Protection des Végétaux', estimated_cost_usd: 50, mandatory: true },
        { name: 'Certificat d\'origine', description: 'Chambre de Commerce du pays exportateur', issuer: 'CCI', estimated_cost_usd: 30, mandatory: true },
        { name: 'ECTN/BESC', description: 'Bordereau Électronique de Suivi des Cargaisons', issuer: 'CNCC Togo', estimated_cost_usd: 150, mandatory: true },
        { name: 'Déclaration douanière (DP)', description: 'Déclaration en douane au port', issuer: 'Douanes Togo', estimated_cost_usd: 0, mandatory: true },
        { name: 'TRIE', description: 'Transit Routier Inter-États (CEDEAO)', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Le cacao en transit vers le Burkina est souvent réexporté. Prévoir le certificat phytosanitaire BF en plus du togolais. Le dédouanement à Cinkansé prend 4-8h en moyenne. Négocier le tarif TRIE à l\'avance.',
    },
    // ─── 2. Coton ─────────────────────────────────────────────
    {
      commodity_hs_code: '5201',
      commodity_name: 'Coton brut',
      estimated_cost_usd: 2200,
      estimated_time_h: 60,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat d\'origine', description: 'Origine CEDEAO = exonération possible', issuer: 'CCI', estimated_cost_usd: 30, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier inter-états', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
        { name: 'Certificat de fumigation', description: 'Anti-parasitaire', issuer: 'Société agréée', estimated_cost_usd: 80, mandatory: false },
      ],
      tips: 'Le coton burkinabè est souvent exporté via Lomé (sens inverse). Pour l\'import, vérifier les quotas UEMOA. Le certificat de fumigation n\'est obligatoire que pour certains marchés de réexport.',
    },
    // ─── 3. Karité ────────────────────────────────────────────
    {
      commodity_hs_code: '1515',
      commodity_name: 'Beurre de karité',
      estimated_cost_usd: 1800,
      estimated_time_h: 48,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat phytosanitaire', description: 'Analyse du beurre', issuer: 'Laboratoire agréé', estimated_cost_usd: 60, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Produit sensible à la chaleur : éviter le transport en saison chaude (mars-mai) sans conteneur réfrigéré. Les coopératives de Ouagadougou achètent en gros via Lomé — bon créneau.',
    },
    // ─── 4. Bétail ────────────────────────────────────────────
    {
      commodity_hs_code: '0102',
      commodity_name: 'Bétail sur pied',
      estimated_cost_usd: 1500,
      estimated_time_h: 96,
      documents_required: [
        { name: 'Certificat vétérinaire', description: 'Santé animale : vaccination, état sanitaire', issuer: 'Direction Élevage', estimated_cost_usd: 80, mandatory: true },
        { name: 'Laissez-passer bétail CEDEAO', description: 'Document de circulation transfrontalière', issuer: 'Services vétérinaires', estimated_cost_usd: 50, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Le bétail descend du Burkina vers le Togo (sens inverse du fret maritime). Cinkansé est le point principal. Prévoir des points d\'eau tous les 100 km. Le transport est lent (15-20 km/h max). Les contrôles vétérinaires à la frontière peuvent durer 24h.',
    },
    // ─── 5. Véhicules d'occasion ──────────────────────────────
    {
      commodity_hs_code: '8703',
      commodity_name: 'Véhicules d\'occasion',
      estimated_cost_usd: 3500,
      estimated_time_h: 120,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime (véhicule)', issuer: 'Armateur / RoRo', estimated_cost_usd: 0, mandatory: true },
        { name: 'Titre de propriété / carte grise', description: 'Preuve de propriété pays d\'origine', issuer: 'Exportateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Contrôle technique export', description: 'CT du pays d\'origine', issuer: 'Centre agréé', estimated_cost_usd: 100, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 200, mandatory: true },
        { name: 'Déclaration douanière', description: 'Dédouanement au port', issuer: 'Douanes', estimated_cost_usd: 0, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 150, mandatory: true },
        { name: 'Taxe COTRACK', description: 'Suivi GPS du véhicule en transit (BF)', issuer: 'COTRACK', estimated_cost_usd: 40, mandatory: true },
      ],
      tips: 'Les véhicules d\'occasion sont le flux principal Lomé→Ouaga. Attention à l\'âge maximum (10 ans au BF). Le COTRACK est obligatoire et le GPS doit rester actif tout le transit. En cas de panne, signaler immédiatement pour éviter la saisie. Négocier l\'assurance transit.',
    },
    // ─── 6. Ciment / Fer à béton ──────────────────────────────
    {
      commodity_hs_code: '2523',
      commodity_name: 'Ciment et matériaux de construction',
      estimated_cost_usd: 1200,
      estimated_time_h: 48,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat de conformité', description: 'Norme NF ou équivalent', issuer: 'Organisme certificateur', estimated_cost_usd: 40, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Volume massif : prévoir des essieux renforcés. Les contrôles de poids (pont-bascule) sont fréquents entre Atakpamé et Sokodé. Surcharge = amende + immobilisation. Le ciment Dangote et Diamond sont les plus demandés au BF.',
    },
    // ─── 7. Produits alimentaires ─────────────────────────────
    {
      commodity_hs_code: '1006',
      commodity_name: 'Riz et produits alimentaires',
      estimated_cost_usd: 2000,
      estimated_time_h: 60,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat sanitaire', description: 'Analyse microbiologique', issuer: 'Laboratoire agréé', estimated_cost_usd: 100, mandatory: true },
        { name: 'Certificat d\'origine', description: 'Pour tarif préférentiel CEDEAO', issuer: 'CCI', estimated_cost_usd: 30, mandatory: false },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Le riz thaïlandais/indien est le produit phare. Le certificat sanitaire BF est vérifié à Cinkansé. Stocker au sec : humidité = refus. Les produits alimentaires ont un régime douanier simplifié en CEDEAO si certificat d\'origine valide.',
    },
    // ─── 8. Hydrocarbures ─────────────────────────────────────
    {
      commodity_hs_code: '2710',
      commodity_name: 'Hydrocarbures (gasoil, essence)',
      estimated_cost_usd: 5000,
      estimated_time_h: 36,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Permis de transport matières dangereuses', description: 'ADR ou équivalent', issuer: 'Ministère Transport', estimated_cost_usd: 200, mandatory: true },
        { name: 'Licence de distribution', description: 'Agrément distributeur BF', issuer: 'Ministère Mines BF', estimated_cost_usd: 0, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 150, mandatory: true },
      ],
      tips: 'Transport prioritaire mais réglementé. Les citernes doivent être inspectées tous les 6 mois. Interdiction de rouler la nuit avec des matières dangereuses (22h-6h). La SONABEL et TotalEnergies sont les principaux clients BF.',
    },
    // ─── 9. Produits pharmaceutiques ──────────────────────────
    {
      commodity_hs_code: '3004',
      commodity_name: 'Produits pharmaceutiques',
      estimated_cost_usd: 4000,
      estimated_time_h: 48,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Autorisation d\'importation', description: 'AMM ou équivalent', issuer: 'Direction Pharmacie BF', estimated_cost_usd: 150, mandatory: true },
        { name: 'Certificat de conformité', description: 'Analyse qualité (lot)', issuer: 'Laboratoire national', estimated_cost_usd: 200, mandatory: true },
        { name: 'Certificat de température', description: 'Chaîne du froid respectée', issuer: 'Transporteur', estimated_cost_usd: 0, mandatory: true },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Chaîne du froid critique pour les vaccins et l\'insuline. Prévoir un conteneur réfrigéré ou un camion frigorifique. La CAMEG (centrale d\'achat BF) est le principal importateur. Le contrôle qualité à Ouagadougou peut prendre 3-5 jours. Les génériques indiens sont le flux principal.',
    },
    // ─── 10. Électronique ─────────────────────────────────────
    {
      commodity_hs_code: '8517',
      commodity_name: 'Électronique et téléphones',
      estimated_cost_usd: 3000,
      estimated_time_h: 48,
      documents_required: [
        { name: 'B/L', description: 'Connaissement maritime', issuer: 'Armateur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Facture commerciale', description: 'Valeur déclarée pour droits de douane', issuer: 'Fournisseur', estimated_cost_usd: 0, mandatory: true },
        { name: 'Certificat de conformité', description: 'CE ou équivalent', issuer: 'Organisme certificateur', estimated_cost_usd: 50, mandatory: false },
        { name: 'ECTN/BESC', description: 'Suivi cargaison', issuer: 'CNCC', estimated_cost_usd: 150, mandatory: true },
        { name: 'TRIE', description: 'Transit routier', issuer: 'Bureau TRIE', estimated_cost_usd: 100, mandatory: true },
      ],
      tips: 'Haut risque de vol : prévoir un conteneur scellé et un suivi GPS. Les téléphones chinois (Tecno, Itel) sont le flux principal. Attention à la déclaration de valeur : sous-évaluation = saisie. Le marché Rood-Woko à Ouagadougou est le hub de distribution.',
    },
  ];

  let seeded = 0;

  for (const entry of entries) {
    // Insérer pour COR-01
    const existing = await ds.query(
      `SELECT id FROM wiki_entries WHERE corridor_id = $1 AND commodity_hs_code = $2`,
      [cor01.id, entry.commodity_hs_code],
    );
    if (existing.length) continue;

    await ds.query(
      `INSERT INTO wiki_entries (corridor_id, commodity_hs_code, commodity_name, documents_required, estimated_cost_usd, estimated_time_h, tips, contributor_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 1)`,
      [
        cor01.id,
        entry.commodity_hs_code,
        entry.commodity_name,
        JSON.stringify(entry.documents_required),
        entry.estimated_cost_usd,
        entry.estimated_time_h,
        entry.tips,
      ],
    );
    seeded++;
  }

  console.log(`[SEED] ${seeded} wiki entries seeded for COR-01`);
}
