import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscriber } from './entities/subscriber.entity';
import {
  MessageParserService,
  ParsedCommand,
  CommandType,
} from './message-parser.service';
import { hashPhone } from '../../shared/crypto.utils';
import { CorridorService } from '../corridor/corridor.service';
import { CorridorReport, ReportType } from '../corridor/entities/corridor-report.entity';
import { createPoint } from '../../shared/geo.utils';
import { formatDuration } from '../../shared/time.utils';

/**
 * Service WhatsApp principal
 * - Réception et traitement des messages entrants
 * - Création des corridor_reports
 * - Gestion des abonnements (START/STOP)
 * - Envoi des réponses (CSW gratuit ou template payant)
 *
 * SÉCURITÉ :
 * - Numéros de téléphone hashés avant tout stockage
 * - Fenêtre CSW trackée pour optimiser les coûts
 * - Déduplication par hash+timestamp
 */
@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly phoneHashSalt: string;
  private readonly accessToken: string;
  private readonly phoneNumberId: string;

  /** Déduplication : hash du dernier message par phone_hash */
  private recentMessages = new Map<string, { hash: string; at: number }>();
  private readonly DEDUP_WINDOW_MS = 30_000; // 30s

  constructor(
    private readonly configService: ConfigService,
    private readonly parser: MessageParserService,
    private readonly corridorService: CorridorService,
    @InjectRepository(Subscriber)
    private readonly subscriberRepo: Repository<Subscriber>,
    @InjectRepository(CorridorReport)
    private readonly reportRepo: Repository<CorridorReport>,
  ) {
    this.phoneHashSalt = this.configService.get('PHONE_HASH_SALT', '');
    this.accessToken = this.configService.get('WHATSAPP_ACCESS_TOKEN', '');
    this.phoneNumberId = this.configService.get('WHATSAPP_PHONE_NUMBER_ID', '');
  }

  /**
   * Traite un message texte entrant
   */
  async handleIncomingText(phone: string, text: string): Promise<string> {
    const phoneHash = hashPhone(phone, this.phoneHashSalt);

    // Déduplication
    if (this.isDuplicate(phoneHash, text)) {
      this.logger.debug(`Duplicate message from ${phoneHash.substring(0, 8)}...`);
      return '';
    }

    const command = this.parser.parse(text);
    return this.processCommand(phone, phoneHash, command);
  }

  /**
   * Traite un partage de localisation
   */
  async handleIncomingLocation(
    phone: string,
    lat: number,
    lon: number,
    caption?: string,
  ): Promise<string> {
    const phoneHash = hashPhone(phone, this.phoneHashSalt);
    const command = this.parser.parseLocation(lat, lon, caption);
    return this.processCommand(phone, phoneHash, command);
  }

  /**
   * Dispatch vers le handler approprié
   */
  private async processCommand(
    phone: string,
    phoneHash: string,
    command: ParsedCommand,
  ): Promise<string> {
    // Mettre à jour la fenêtre CSW
    await this.touchSubscriber(phoneHash);

    switch (command.type) {
      case CommandType.SUBSCRIBE:
        return this.handleSubscribe(phoneHash, command);
      case CommandType.UNSUBSCRIBE:
        return this.handleUnsubscribe(phoneHash);
      case CommandType.CHECKPOINT:
        return this.handleReport(phoneHash, command, ReportType.CHECKPOINT);
      case CommandType.BORDER:
        return this.handleReport(phoneHash, command, ReportType.BORDER);
      case CommandType.ROAD:
        return this.handleReport(phoneHash, command, ReportType.ROAD);
      case CommandType.PORT_EXIT:
        return this.handleReport(phoneHash, command, ReportType.PORT_EXIT);
      case CommandType.SECURITY:
        return this.handleSecurity(phoneHash, command);
      case CommandType.STATUS:
        return this.handleStatus(command);
      case CommandType.LOCATION:
        return this.handleLocationOnly(phoneHash, command);
      case CommandType.UNKNOWN:
      default:
        return this.getHelpMessage();
    }
  }

  // ─── Handlers ──────────────────────────────────────────────

  private async handleSubscribe(
    phoneHash: string,
    command: ParsedCommand,
  ): Promise<string> {
    const corridorCode = command.corridorCode || 'COR-01';
    const corridor = await this.corridorService.findByCode(corridorCode);
    if (!corridor) {
      return `Corridor inconnu : ${corridorCode}. Essayez START LOME-OUAGA`;
    }

    let subscriber = await this.subscriberRepo.findOne({
      where: { phone_hash: phoneHash },
    });

    if (subscriber) {
      if (!subscriber.corridor_ids.includes(corridor.id)) {
        subscriber.corridor_ids = [...subscriber.corridor_ids, corridor.id];
      }
      subscriber.is_active = true;
      await this.subscriberRepo.save(subscriber);
    } else {
      subscriber = this.subscriberRepo.create({
        phone_hash: phoneHash,
        corridor_ids: [corridor.id],
        is_active: true,
        last_csw_window_at: new Date(),
      });
      await this.subscriberRepo.save(subscriber);
    }

    return (
      `Bienvenue sur CorridorWiki !\n` +
      `Vous êtes abonné au corridor ${corridor.name} (${corridor.total_distance_km} km).\n\n` +
      `Commandes disponibles :\n` +
      `CK [lieu] [temps] — Checkpoint\n` +
      `FR [lieu] [temps] — Frontière\n` +
      `RD [lieu] OK|LENT|BLOQUE — Route\n` +
      `SORTIE [conteneur] [terminal] — Sortie port\n` +
      `SEC [lieu] [desc] — Alerte sécurité\n` +
      `STATUT [corridor] — État du corridor\n` +
      `STOP — Se désabonner\n\n` +
      `Partagez votre position GPS pour une localisation précise.`
    );
  }

  private async handleUnsubscribe(phoneHash: string): Promise<string> {
    const subscriber = await this.subscriberRepo.findOne({
      where: { phone_hash: phoneHash },
    });

    if (subscriber) {
      subscriber.is_active = false;
      await this.subscriberRepo.save(subscriber);
    }

    return 'Vous êtes désabonné. Envoyez START pour vous réabonner à tout moment.';
  }

  private async handleReport(
    phoneHash: string,
    command: ParsedCommand,
    reportType: ReportType,
  ): Promise<string> {
    // Trouver le corridor de l'abonné
    const subscriber = await this.subscriberRepo.findOne({
      where: { phone_hash: phoneHash },
    });

    if (!subscriber || !subscriber.is_active || subscriber.corridor_ids.length === 0) {
      return 'Vous n\'êtes abonné à aucun corridor. Envoyez START LOME-OUAGA pour commencer.';
    }

    const corridorId = subscriber.corridor_ids[0]; // Premier corridor abonné

    const report = this.reportRepo.create({
      corridor_id: corridorId,
      reporter_phone_hash: phoneHash,
      report_type: reportType,
      location_name: command.location,
      wait_time_min: command.waitTimeMin,
      description: command.description || command.roadStatus,
      confidence_score: subscriber.confidence_score,
      location:
        command.latitude && command.longitude
          ? (createPoint(command.latitude, command.longitude) as any)
          : undefined,
    });

    await this.reportRepo.save(report);

    // Incrémenter le compteur de reports
    subscriber.total_reports += 1;
    // Augmenter la confiance progressivement (max 0.95)
    subscriber.confidence_score = Math.min(
      0.95,
      subscriber.confidence_score + 0.01,
    );
    await this.subscriberRepo.save(subscriber);

    // Construire la réponse
    const locationStr = command.location || 'Position inconnue';
    const waitStr = command.waitTimeMin
      ? ` — attente ${formatDuration(command.waitTimeMin)}`
      : '';

    const typeLabels: Record<ReportType, string> = {
      CHECKPOINT: 'Checkpoint',
      BORDER: 'Frontière',
      ROAD: 'Route',
      PORT_EXIT: 'Sortie port',
      SECURITY: 'Sécurité',
    };

    return (
      `${typeLabels[reportType]} enregistré : ${locationStr}${waitStr}\n` +
      `Merci pour votre contribution ! (${subscriber.total_reports} signalements)`
    );
  }

  private async handleSecurity(
    phoneHash: string,
    command: ParsedCommand,
  ): Promise<string> {
    // Créer le report comme les autres
    const response = await this.handleReport(
      phoneHash,
      command,
      ReportType.SECURITY,
    );

    // TODO Phase 2 : déclencher une alerte push aux abonnés du corridor
    this.logger.warn(
      `SECURITY ALERT: ${command.location} — ${command.description} (reporter: ${phoneHash.substring(0, 8)}...)`,
    );

    return `ALERTE SÉCURITÉ enregistrée : ${command.location}\n${command.description || ''}\nLes abonnés du corridor seront notifiés.`;
  }

  private async handleStatus(command: ParsedCommand): Promise<string> {
    const code = command.corridorCode || 'COR-01';
    const corridor = await this.corridorService.findByCode(code);
    if (!corridor) {
      return `Corridor inconnu : ${code}`;
    }

    const reports = await this.corridorService.getRecentReports(corridor.id, 6);

    if (reports.length === 0) {
      return `${corridor.name} — Aucun signalement dans les 6 dernières heures.`;
    }

    const summary = reports.slice(0, 5).map((r) => {
      const time = new Date(r.created_at).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const wait = r.wait_time_min ? ` (${formatDuration(r.wait_time_min)})` : '';
      return `${time} ${r.report_type} ${r.location_name || ''}${wait}`;
    });

    return (
      `${corridor.name} — ${reports.length} signalement(s) (6h)\n\n` +
      summary.join('\n')
    );
  }

  private async handleLocationOnly(
    phoneHash: string,
    command: ParsedCommand,
  ): Promise<string> {
    return (
      `Position reçue : ${command.latitude?.toFixed(4)}, ${command.longitude?.toFixed(4)}\n` +
      `Ajoutez une commande avec votre position :\n` +
      `Ex: CK Cinkansé 45 embouteillage`
    );
  }

  private getHelpMessage(): string {
    return (
      `CorridorWiki — Commandes :\n\n` +
      `START [corridor] — S'abonner\n` +
      `CK [lieu] [min] [note] — Checkpoint\n` +
      `FR [lieu] [min] — Frontière\n` +
      `RD [lieu] OK|LENT|BLOQUE — Route\n` +
      `SORTIE [conteneur] [terminal] — Sortie port\n` +
      `SEC [lieu] [desc] — Sécurité\n` +
      `STATUT [corridor] — État corridor\n` +
      `STOP — Se désabonner\n\n` +
      `Exemples de corridors : LOME-OUAGA, TEMA-OUAGA, COTONOU-NIAMEY`
    );
  }

  // ─── Utilitaires ────────────────────────────────────────────

  /**
   * Met à jour le timestamp du dernier message (fenêtre CSW)
   */
  private async touchSubscriber(phoneHash: string): Promise<void> {
    await this.subscriberRepo.update(
      { phone_hash: phoneHash },
      { last_message_at: new Date(), last_csw_window_at: new Date() },
    );
  }

  /**
   * Déduplication : même contenu du même expéditeur dans les 30s
   */
  private isDuplicate(phoneHash: string, text: string): boolean {
    const now = Date.now();
    const key = phoneHash;
    const msgHash = `${text.trim().toLowerCase().substring(0, 100)}`;

    const recent = this.recentMessages.get(key);
    if (recent && recent.hash === msgHash && now - recent.at < this.DEDUP_WINDOW_MS) {
      return true;
    }

    this.recentMessages.set(key, { hash: msgHash, at: now });

    // Nettoyage périodique de la map
    if (this.recentMessages.size > 10000) {
      const cutoff = now - this.DEDUP_WINDOW_MS;
      for (const [k, v] of this.recentMessages) {
        if (v.at < cutoff) this.recentMessages.delete(k);
      }
    }

    return false;
  }

  // ─── API d'envoi ────────────────────────────────────────────

  /** Max retries for rate-limited requests */
  private readonly MAX_RETRIES = 3;

  /**
   * Envoie un message texte via WhatsApp Cloud API
   * SÉCURITÉ : le token est en variable d'environnement, jamais hardcodé
   */
  async sendMessage(phone: string, text: string): Promise<boolean> {
    return this.callMetaApi({
      messaging_product: 'whatsapp',
      to: phone,
      type: 'text',
      text: { body: text },
    });
  }

  /**
   * Envoie un message template (pour alertes proactives hors fenêtre CSW 24h).
   * Les templates doivent être pré-approuvés sur le Meta Business Manager.
   *
   * @param phone - Numéro du destinataire (format international, ex: 22890123456)
   * @param templateName - Nom du template approuvé (ex: 'corridor_alert')
   * @param languageCode - Code langue ISO (ex: 'fr', 'en')
   * @param bodyParameters - Paramètres texte pour le composant body du template
   */
  async sendTemplateMessage(
    phone: string,
    templateName: string,
    languageCode: string,
    bodyParameters: string[],
  ): Promise<boolean> {
    const components: any[] = [];
    if (bodyParameters.length > 0) {
      components.push({
        type: 'body',
        parameters: bodyParameters.map((text) => ({ type: 'text', text })),
      });
    }

    return this.callMetaApi({
      messaging_product: 'whatsapp',
      to: phone,
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components,
      },
    });
  }

  /**
   * Envoie une alerte corridor via template WhatsApp.
   * Utilisé pour les notifications push aux abonnés.
   */
  async sendCorridorAlert(
    phone: string,
    corridorName: string,
    segment: string,
    status: string,
  ): Promise<boolean> {
    return this.sendTemplateMessage(phone, 'corridor_alert', 'fr', [
      corridorName,
      segment,
      status,
    ]);
  }

  /**
   * Appel bas niveau vers l'API Meta WhatsApp Cloud.
   * Gère le retry automatique sur 429 (rate limit) avec backoff exponentiel.
   * Log un avertissement explicite sur 401/403 (token expiré ou invalide).
   */
  private async callMetaApi(
    payload: Record<string, any>,
    attempt = 1,
  ): Promise<boolean> {
    if (!this.accessToken || !this.phoneNumberId) {
      this.logger.warn('WhatsApp credentials not configured — message not sent');
      return false;
    }

    try {
      const url = `https://graph.facebook.com/v21.0/${this.phoneNumberId}/messages`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        return true;
      }

      const errBody = await response.text();

      // Auth errors — likely expired test token or revoked access
      if (response.status === 401 || response.status === 403) {
        this.logger.error(
          `WhatsApp API auth error (${response.status}): token may be expired or revoked. ` +
          `Test tokens expire every 24h — use a permanent System User token for production. ` +
          `Response: ${errBody}`,
        );
        return false;
      }

      // Rate limit — retry with exponential backoff
      if (response.status === 429 && attempt < this.MAX_RETRIES) {
        const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
        this.logger.warn(
          `WhatsApp API rate limited (429) — retrying in ${delay}ms (attempt ${attempt}/${this.MAX_RETRIES})`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.callMetaApi(payload, attempt + 1);
      }

      this.logger.error(
        `WhatsApp send error: ${response.status} ${errBody}`,
      );
      return false;
    } catch (err) {
      this.logger.error(`WhatsApp send error: ${(err as Error).message}`);
      return false;
    }
  }
}
