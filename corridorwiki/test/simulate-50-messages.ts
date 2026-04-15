/**
 * Test d'intégration : simule 50 messages WhatsApp via l'API /api/simulate/whatsapp
 *
 * Usage : ts-node test/simulate-50-messages.ts
 * Prérequis : l'API doit tourner sur localhost:3000
 */

const API = 'http://localhost:3000/api/simulate/whatsapp';

interface SimMessage {
  phone: string;
  text?: string;
  latitude?: number;
  longitude?: number;
  caption?: string;
  description: string;
}

const messages: SimMessage[] = [
  // ─── Onboarding (5 messages) ─────────────────────────────
  { phone: '+22890000001', text: 'START LOME-OUAGA', description: 'Subscribe chauffeur 1' },
  { phone: '+22890000002', text: 'START LOME-OUAGA', description: 'Subscribe chauffeur 2' },
  { phone: '+22890000003', text: 'START tema-ouaga', description: 'Subscribe chauffeur 3 (Tema)' },
  { phone: '+22890000004', text: 'START cotonou-niamey', description: 'Subscribe chauffeur 4' },
  { phone: '+22890000005', text: 'START COR-01', description: 'Subscribe chauffeur 5 (par code)' },

  // ─── Checkpoints COR-01 Lomé→Ouaga (15 messages) ────────
  { phone: '+22890000001', text: 'CK Lomé 0', description: 'Départ de Lomé' },
  { phone: '+22890000001', text: 'CK Tsevie 10', description: 'Checkpoint Tsévié' },
  { phone: '+22890000002', text: 'CK Atakpame 25 route correcte', description: 'Checkpoint Atakpamé' },
  { phone: '+22890000001', text: 'CK Sokode 15', description: 'Checkpoint Sokodé' },
  { phone: '+22890000002', text: 'CK Kara 20 controle police', description: 'Checkpoint Kara + note' },
  { phone: '+22890000005', text: 'CK Dapaong 30', description: 'Checkpoint Dapaong' },
  { phone: '+22890000001', text: 'ck ckanse 45', description: 'Checkpoint Cinkansé (alias, minuscule)' },
  { phone: '+22890000002', text: 'CK Cinkansé 90 tres long', description: 'Cinkansé — longue attente' },
  { phone: '+22890000005', text: 'CK Tenkodogo 5', description: 'Checkpoint Tenkodogo' },
  { phone: '+22890000001', text: 'CK ouaga 0', description: 'Arrivée Ouagadougou' },
  { phone: '+22890000002', text: 'CK ouaga 0 arrive', description: 'Arrivée Ouagadougou ch2' },
  { phone: '+22890000001', text: 'CK Sokode 20min embouteillage', description: 'Sokodé avec suffix min' },
  { phone: '+22890000005', text: 'CK ferke 35', description: 'Alias Ferkessédougou' },
  { phone: '+22890000002', text: 'CK bolga 15', description: 'Alias Bolgatanga' },
  { phone: '+22890000001', text: 'CK bobo 40 route degradee', description: 'Alias Bobo-Dioulasso' },

  // ─── Frontière (5 messages) ──────────────────────────────
  { phone: '+22890000001', text: 'FR Cinkansé 120', description: 'Frontière 2h' },
  { phone: '+22890000002', text: 'FR ckanse 180 trop long', description: 'Frontière 3h (alias)' },
  { phone: '+22890000005', text: 'FR paga 45', description: 'Frontière Paga (Ghana)' },
  { phone: '+22890000004', text: 'FR Malanville 60', description: 'Frontière BJ/NE' },
  { phone: '+22890000001', text: 'FR Cinkansé 30', description: 'Frontière réduite à 30 min' },

  // ─── Route (5 messages) ──────────────────────────────────
  { phone: '+22890000001', text: 'RD Tsevie OK', description: 'Route OK' },
  { phone: '+22890000002', text: 'RD Sokode LENT', description: 'Route lente' },
  { phone: '+22890000005', text: 'RD Atakpame BLOQUE', description: 'Route bloquée' },
  { phone: '+22890000001', text: 'RD Kara OK', description: 'Route OK Kara' },
  { phone: '+22890000002', text: 'rd dapaong lent', description: 'Route lente (minuscule)' },

  // ─── Sortie port (3 messages) ────────────────────────────
  { phone: '+22890000001', text: 'SORTIE TEMU2345678 LCT', description: 'Sortie port conteneur LCT' },
  { phone: '+22890000002', text: 'SORTIE MSCU7654321 mps', description: 'Sortie MPS T3 (alias)' },
  { phone: '+22890000005', text: 'SORTIE CMAU1234567 tc2', description: 'Sortie TC2 Abidjan' },

  // ─── Sécurité (3 messages) ───────────────────────────────
  { phone: '+22890000001', text: 'SEC Dapaong braquage sur la route', description: 'Alerte sécurité' },
  { phone: '+22890000002', text: 'SEC Kara controle militaire abusif', description: 'Sécurité Kara' },
  { phone: '+22890000005', text: 'sec ferke route dangereuse la nuit', description: 'Sécurité Ferke (min.)' },

  // ─── Statut (3 messages) ─────────────────────────────────
  { phone: '+22890000001', text: 'STATUT LOME-OUAGA', description: 'Statut COR-01' },
  { phone: '+22890000003', text: 'STATUT tema-ouaga', description: 'Statut COR-02' },
  { phone: '+22890000004', text: 'STATUS COR-05', description: 'Statut COR-05 (EN)' },

  // ─── Localisation GPS (5 messages) ───────────────────────
  { phone: '+22890000001', latitude: 11.1000, longitude: 0.0167, caption: 'CK Cinkansé 60', description: 'GPS + checkpoint Cinkansé' },
  { phone: '+22890000002', latitude: 6.1319, longitude: 1.2855, description: 'GPS seul (port de Lomé)' },
  { phone: '+22890000005', latitude: 8.9830, longitude: 1.1333, caption: 'RD Sokode OK', description: 'GPS + route Sokodé' },
  { phone: '+22890000001', latitude: 12.3714, longitude: -1.5197, caption: 'CK ouaga 0 arrive', description: 'GPS arrivée Ouaga' },
  { phone: '+22890000002', latitude: 7.5270, longitude: 1.1220, caption: 'FR Atakpame 20', description: 'GPS frontière Atakpamé' },

  // ─── Messages inconnus / edge cases (4 messages) ─────────
  { phone: '+22890000001', text: 'Bonjour', description: 'Message inconnu → aide' },
  { phone: '+22890000006', text: 'CK Lomé 10', description: 'Non abonné qui signale' },
  { phone: '+22890000001', text: 'STOP', description: 'Désabonnement' },
  { phone: '+22890000001', text: 'CK Lomé 10', description: 'Signalement après STOP' },
];

async function run() {
  console.log(`\n🚀 Simulation de ${messages.length} messages WhatsApp\n`);
  console.log('='.repeat(80));

  let success = 0;
  let errors = 0;

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    try {
      const body: any = { phone: msg.phone };
      if (msg.latitude !== undefined) {
        body.latitude = msg.latitude;
        body.longitude = msg.longitude;
        body.caption = msg.caption;
      } else {
        body.text = msg.text;
      }

      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      const input = msg.text || `GPS ${msg.latitude},${msg.longitude}`;
      const responsePreview = (data.response || data.error || '').substring(0, 80);

      console.log(
        `[${String(i + 1).padStart(2, '0')}] ${msg.description.padEnd(40)} | ${input.padEnd(35)} → ${responsePreview}`,
      );

      success++;
    } catch (err: any) {
      console.error(`[${i + 1}] ERREUR: ${msg.description} — ${err.message}`);
      errors++;
    }
  }

  console.log('='.repeat(80));
  console.log(`\n✅ ${success} OK / ❌ ${errors} erreurs / Total: ${messages.length}\n`);

  // Vérification finale
  console.log('── Vérification des données ──');
  const corridors = await fetch('http://localhost:3000/api/corridors/COR-01/reports?hours=1');
  const reports = await corridors.json();
  console.log(`Reports COR-01 (1h) : ${Array.isArray(reports) ? reports.length : 0}`);

  const health = await fetch('http://localhost:3000/api/health');
  const h = await health.json();
  console.log(`API status: ${h.status}`);
}

run().catch(console.error);
