import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vessel } from './entities/vessel.entity';
import { PortEvent } from './entities/port-event.entity';
import { ShippingService } from './entities/shipping-service.entity';

/**
 * Association navire → service maritime par pattern matching
 *
 * Algorithme :
 * 1. Pour chaque navire, on récupère sa séquence de port_events (accostages)
 * 2. On extrait la rotation ordonnée des ports visités
 * 3. On compare cette rotation avec les rotations déclarées des services
 * 4. Le meilleur match (LCS ≥ 60% des ports du service) → association
 *
 * Nécessite minimum 3 mois de données AIS pour être fiable.
 */
@Injectable()
export class ServiceMatcherService {
  private readonly logger = new Logger(ServiceMatcherService.name);

  constructor(
    @InjectRepository(Vessel)
    private readonly vesselRepo: Repository<Vessel>,
    @InjectRepository(PortEvent)
    private readonly eventRepo: Repository<PortEvent>,
    @InjectRepository(ShippingService)
    private readonly serviceRepo: Repository<ShippingService>,
  ) {}

  /**
   * Lance le matching pour tous les navires ayant assez de données
   * Retourne le nombre d'associations mises à jour
   */
  async matchAll(): Promise<number> {
    const services = await this.serviceRepo.find();
    if (services.length === 0) return 0;

    // Navires avec au moins 3 accostages distincts
    const activeVessels = await this.eventRepo
      .createQueryBuilder('pe')
      .select('pe.mmsi', 'mmsi')
      .where("pe.event_type = 'BERTHED'")
      .groupBy('pe.mmsi')
      .having('COUNT(DISTINCT pe.port_id) >= 3')
      .getRawMany();

    let matched = 0;

    for (const { mmsi } of activeVessels) {
      const result = await this.matchVessel(mmsi, services);
      if (result) matched++;
    }

    this.logger.log(`Service matching: ${matched}/${activeVessels.length} vessels matched`);
    return matched;
  }

  /**
   * Match un navire spécifique contre tous les services
   */
  async matchVessel(
    mmsi: number,
    services?: ShippingService[],
  ): Promise<ShippingService | null> {
    if (!services) {
      services = await this.serviceRepo.find();
    }

    // Récupérer la rotation observée (ports visités en ordre chronologique)
    const events = await this.eventRepo
      .createQueryBuilder('pe')
      .where('pe.mmsi = :mmsi', { mmsi })
      .andWhere("pe.event_type = 'BERTHED'")
      .orderBy('pe.timestamp', 'ASC')
      .getMany();

    if (events.length < 3) return null;

    // Extraire la séquence unique de ports (dédupliqués consécutifs)
    const observedPortIds = this.deduplicateConsecutive(
      events.map((e) => e.port_id),
    );

    // Trouver le meilleur match
    let bestService: ShippingService | null = null;
    let bestScore = 0;

    for (const service of services) {
      const servicePortIds = service.rotation_ports.map(
        (rp: any) => rp.port_id,
      ).filter(Boolean);

      if (servicePortIds.length === 0) continue;

      const score = this.lcsScore(observedPortIds, servicePortIds);

      if (score > bestScore && score >= 0.6) {
        bestScore = score;
        bestService = service;
      }
    }

    if (bestService) {
      await this.vesselRepo.update(
        { mmsi },
        { current_service_id: bestService.id },
      );

      // Ajouter le MMSI au service s'il n'y est pas
      if (!bestService.vessels_mmsi.includes(mmsi)) {
        bestService.vessels_mmsi = [...bestService.vessels_mmsi, mmsi];
        await this.serviceRepo.save(bestService);
      }

      this.logger.log(
        `MMSI ${mmsi} matched to ${bestService.carrier} ${bestService.service_name} (score: ${(bestScore * 100).toFixed(0)}%)`,
      );
    }

    return bestService;
  }

  /**
   * Longest Common Subsequence score normalisé
   * Retourne un ratio 0-1 du LCS par rapport à la longueur de la rotation du service
   */
  private lcsScore(observed: string[], serviceRotation: string[]): number {
    const n = observed.length;
    const m = serviceRotation.length;
    if (m === 0) return 0;

    // DP table pour LCS
    const dp: number[][] = Array.from({ length: n + 1 }, () =>
      Array(m + 1).fill(0),
    );

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (observed[i - 1] === serviceRotation[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    return dp[n][m] / m;
  }

  /**
   * Supprime les doublons consécutifs (un navire peut rester au même port)
   */
  private deduplicateConsecutive(arr: string[]): string[] {
    return arr.filter((val, i) => i === 0 || val !== arr[i - 1]);
  }
}
