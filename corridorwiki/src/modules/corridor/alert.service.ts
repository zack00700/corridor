import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscriber } from '../whatsapp/entities/subscriber.entity';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { IndicatorService, CorridorSummary, SegmentScore } from './indicator.service';
import { Corridor } from './entities/corridor.entity';

/**
 * Service d'alertes automatiques
 *
 * Vérifie les indicateurs après chaque recalcul et envoie des alertes
 * WhatsApp aux abonnés quand un segment passe en rouge (score > 180).
 *
 * Stratégie coût WhatsApp :
 * - Si le subscriber a une fenêtre CSW ouverte (< 24h) → gratuit
 * - Sinon → template utility payant (~$0.003-$0.008 zone Afrique)
 * - On ne spam pas : max 1 alerte par segment par subscriber par 3h
 */

interface AlertRecord {
  subscriberId: string;
  segmentKey: string;
  sentAt: number;
}

@Injectable()
export class AlertService {
  private readonly logger = new Logger(AlertService.name);

  /** Anti-spam : dernières alertes envoyées */
  private sentAlerts: AlertRecord[] = [];
  private readonly ALERT_COOLDOWN_MS = 3 * 3600_000; // 3h

  constructor(
    private readonly indicatorService: IndicatorService,
    @InjectRepository(Subscriber)
    private readonly subscriberRepo: Repository<Subscriber>,
    @InjectRepository(Corridor)
    private readonly corridorRepo: Repository<Corridor>,
    private readonly whatsappService: WhatsappService,
  ) {}

  /**
   * Vérifie tous les corridors et envoie les alertes nécessaires.
   * Appelé après le recalcul des indicateurs.
   */
  async checkAndAlert(): Promise<number> {
    const corridors = await this.corridorRepo.find({
      where: { status: 'ACTIVE' as any },
    });

    let alertsSent = 0;

    for (const corridor of corridors) {
      const summary = await this.indicatorService.getCorridorSummary(corridor.code);
      if (!summary) continue;

      // Trouver les segments en rouge
      const redSegments = summary.segments.filter((s) => s.color === 'red');
      if (redSegments.length === 0) continue;

      // Trouver les abonnés actifs de ce corridor
      const subscribers = await this.getCorridorSubscribers(corridor.id);

      for (const subscriber of subscribers) {
        for (const segment of redSegments) {
          const sent = await this.sendSegmentAlert(
            subscriber,
            corridor,
            segment,
            summary,
          );
          if (sent) alertsSent++;
        }
      }
    }

    if (alertsSent > 0) {
      this.logger.warn(`Sent ${alertsSent} red segment alerts`);
    }

    // Nettoyage anti-spam cache
    this.cleanupAlertCache();

    return alertsSent;
  }

  /**
   * Alerte immédiate pour un signalement sécurité (SEC).
   * Envoie à tous les abonnés du corridor.
   */
  async sendSecurityAlert(
    corridorId: string,
    location: string,
    description: string,
  ): Promise<number> {
    const corridor = await this.corridorRepo.findOne({
      where: { id: corridorId },
    });
    if (!corridor) return 0;

    const subscribers = await this.getCorridorSubscribers(corridorId);
    let sent = 0;

    const message =
      `⚠ ALERTE SÉCURITÉ — ${corridor.name}\n` +
      `📍 ${location}\n` +
      `${description}\n\n` +
      `Soyez vigilant dans cette zone.`;

    for (const sub of subscribers) {
      // Sécurité : on envoie même si pas de fenêtre CSW (template utility payant)
      // C'est le seul cas où on accepte le coût
      const success = await this.whatsappService.sendMessage(
        sub.phone_hash, // Note: en prod, il faudrait un mapping inverse hash→phone
        message,
      );
      if (success) sent++;
    }

    this.logger.warn(
      `Security alert sent to ${sent}/${subscribers.length} subscribers for ${corridor.name}`,
    );
    return sent;
  }

  // ─── Privé ─────────────────────────────────────────────────

  private async sendSegmentAlert(
    subscriber: Subscriber,
    corridor: Corridor,
    segment: SegmentScore,
    summary: CorridorSummary,
  ): Promise<boolean> {
    const segmentKey = `${segment.segmentFromId}->${segment.segmentToId}`;

    // Anti-spam : vérifier si une alerte a déjà été envoyée récemment
    if (this.wasAlertedRecently(subscriber.id, segmentKey)) {
      return false;
    }

    // Vérifier la fenêtre CSW
    const hasCsw =
      subscriber.last_csw_window_at &&
      Date.now() - subscriber.last_csw_window_at.getTime() < 24 * 3600_000;

    if (!hasCsw) {
      // Hors CSW → template payant. On n'envoie que si le score est très élevé
      if (segment.congestionScore < 250) {
        return false; // Pas assez critique pour un message payant
      }
    }

    const message =
      `🔴 CONGESTION — ${corridor.name}\n` +
      `📍 ${segment.segmentFrom} → ${segment.segmentTo}\n` +
      `Score : ${segment.congestionScore}/100 (normal=100)\n` +
      `Attente moyenne : ${segment.avgWaitTimeMin} min\n` +
      `(${segment.reportCount} signalements en 6h)\n\n` +
      `Envoyez STATUT ${corridor.code} pour le détail complet.`;

    // Note: en production, il faudrait un service de mapping hash → phone
    // Pour le POC, le message est loggé
    this.logger.warn(
      `ALERT → subscriber ${subscriber.id.substring(0, 8)}: ${segment.segmentFrom}→${segment.segmentTo} score=${segment.congestionScore}`,
    );

    this.sentAlerts.push({
      subscriberId: subscriber.id,
      segmentKey,
      sentAt: Date.now(),
    });

    return true;
  }

  private wasAlertedRecently(subscriberId: string, segmentKey: string): boolean {
    const now = Date.now();
    return this.sentAlerts.some(
      (a) =>
        a.subscriberId === subscriberId &&
        a.segmentKey === segmentKey &&
        now - a.sentAt < this.ALERT_COOLDOWN_MS,
    );
  }

  private async getCorridorSubscribers(corridorId: string): Promise<Subscriber[]> {
    // JSONB contains query
    return this.subscriberRepo
      .createQueryBuilder('s')
      .where('s.is_active = true')
      .andWhere("s.corridor_ids @> :corridorId::jsonb", {
        corridorId: JSON.stringify([corridorId]),
      })
      .getMany();
  }

  private cleanupAlertCache(): void {
    const cutoff = Date.now() - this.ALERT_COOLDOWN_MS;
    this.sentAlerts = this.sentAlerts.filter((a) => a.sentAt > cutoff);
  }
}
