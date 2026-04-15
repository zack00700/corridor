import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Corridor } from './entities/corridor.entity';
import { CorridorWaypoint } from './entities/corridor-waypoint.entity';
import { CorridorReport, ReportType } from './entities/corridor-report.entity';
import {
  CorridorIndicator,
  IndicatorType,
} from './entities/corridor-indicator.entity';

/**
 * Calcul des indicateurs de corridor par segment.
 *
 * Score de congestion = (temps_rapporté_moyen / temps_normal) × 100
 *   - Vert   : < 120 (fluide)
 *   - Orange  : 120–180 (ralenti)
 *   - Rouge   : > 180 (congestionné)
 *
 * Fenêtre glissante : 6h (crowdsource), recalcul toutes les 15 min.
 */

/** Temps normaux par segment en heures (estimations réalistes camion) */
const NORMAL_TIMES: Record<string, Record<string, number>> = {
  'COR-01': {
    'Lomé (Port)->Tsévié': 1.0,
    'Tsévié->Atakpamé': 2.5,
    'Atakpamé->Sokodé': 2.5,
    'Sokodé->Kara': 1.5,
    'Kara->Dapaong': 3.0,
    'Dapaong->Cinkansé': 1.0,
    'Cinkansé->Tenkodogo': 2.0,
    'Tenkodogo->Ouagadougou': 2.5,
  },
  'COR-02': {
    'Tema (Port)->Accra': 0.5,
    'Accra->Kumasi': 4.0,
    'Kumasi->Techiman': 2.0,
    'Techiman->Tamale': 3.5,
    'Tamale->Bolgatanga': 2.5,
    'Bolgatanga->Paga': 0.5,
    'Paga->Ouagadougou': 3.0,
  },
  'COR-03': {
    'Abidjan (Port)->Yamoussoukro': 3.0,
    'Yamoussoukro->Bouaké': 2.0,
    'Bouaké->Ferkessédougou': 4.0,
    'Ferkessédougou->Niangoloko': 1.5,
    'Niangoloko->Bobo-Dioulasso': 1.5,
    'Bobo-Dioulasso->Ouagadougou': 5.0,
  },
  'COR-05': {
    'Cotonou (Port)->Bohicon': 2.0,
    'Bohicon->Parakou': 4.0,
    'Parakou->Malanville': 5.0,
    'Malanville->Dosso': 3.0,
    'Dosso->Niamey': 2.0,
  },
};

export interface SegmentScore {
  segmentFrom: string;
  segmentTo: string;
  segmentFromId: string;
  segmentToId: string;
  congestionScore: number;
  avgWaitTimeMin: number;
  reportCount: number;
  normalTimeH: number;
  color: 'green' | 'orange' | 'red' | 'gray';
}

export interface CorridorSummary {
  corridorCode: string;
  corridorName: string;
  globalScore: number;
  globalColor: 'green' | 'orange' | 'red' | 'gray';
  segments: SegmentScore[];
  totalReports: number;
  lastReportAt: Date | null;
}

@Injectable()
export class IndicatorService {
  private readonly logger = new Logger(IndicatorService.name);

  constructor(
    @InjectRepository(Corridor)
    private readonly corridorRepo: Repository<Corridor>,
    @InjectRepository(CorridorWaypoint)
    private readonly waypointRepo: Repository<CorridorWaypoint>,
    @InjectRepository(CorridorReport)
    private readonly reportRepo: Repository<CorridorReport>,
    @InjectRepository(CorridorIndicator)
    private readonly indicatorRepo: Repository<CorridorIndicator>,
  ) {}

  /**
   * Recalcule tous les indicateurs pour tous les corridors actifs.
   * Appelé par le scheduler toutes les 15 min.
   */
  async recalculateAll(): Promise<number> {
    const corridors = await this.corridorRepo.find({
      where: { status: 'ACTIVE' as any },
      relations: ['waypoints'],
    });

    let totalIndicators = 0;

    for (const corridor of corridors) {
      const count = await this.recalculateCorridor(corridor);
      totalIndicators += count;
    }

    this.logger.log(
      `Recalculated ${totalIndicators} indicators for ${corridors.length} corridors`,
    );
    return totalIndicators;
  }

  /**
   * Recalcule les indicateurs d'un corridor spécifique.
   */
  async recalculateCorridor(corridor: Corridor): Promise<number> {
    const waypoints = corridor.waypoints
      ? corridor.waypoints.sort((a, b) => a.sequence_order - b.sequence_order)
      : await this.waypointRepo.find({
          where: { corridor_id: corridor.id },
          order: { sequence_order: 'ASC' },
        });

    if (waypoints.length < 2) return 0;

    const since = new Date(Date.now() - 6 * 3600_000); // 6h glissantes
    let saved = 0;

    for (let i = 0; i < waypoints.length - 1; i++) {
      const from = waypoints[i];
      const to = waypoints[i + 1];

      // Trouver les reports dans ce segment (par location_name)
      const reports = await this.findReportsForSegment(
        corridor.id,
        from.name,
        to.name,
        since,
      );

      const normalTimeH = this.getNormalTime(corridor.code, from.name, to.name);
      const avgWaitMin = this.calculateAvgWaitTime(reports);
      const score = this.calculateCongestionScore(avgWaitMin, normalTimeH);

      // Sauvegarder les 3 types d'indicateurs
      await this.saveIndicator(
        corridor.id,
        from.id,
        to.id,
        IndicatorType.CONGESTION_SCORE,
        score,
        reports.length,
      );
      await this.saveIndicator(
        corridor.id,
        from.id,
        to.id,
        IndicatorType.AVG_WAIT_TIME,
        avgWaitMin,
        reports.length,
      );
      await this.saveIndicator(
        corridor.id,
        from.id,
        to.id,
        IndicatorType.REPORT_COUNT,
        reports.length,
        reports.length,
      );

      // Indicateur sécurité
      const secReports = reports.filter(
        (r) => r.report_type === ReportType.SECURITY,
      );
      if (secReports.length > 0) {
        await this.saveIndicator(
          corridor.id,
          from.id,
          to.id,
          IndicatorType.SECURITY_ALERT,
          secReports.length,
          secReports.length,
        );
      }

      saved += 3 + (secReports.length > 0 ? 1 : 0);
    }

    return saved;
  }

  /**
   * Calcule le résumé complet d'un corridor avec scores colorés.
   */
  async getCorridorSummary(corridorCode: string): Promise<CorridorSummary | null> {
    const corridor = await this.corridorRepo.findOne({
      where: { code: corridorCode },
      relations: ['waypoints'],
    });
    if (!corridor) return null;

    const waypoints = corridor.waypoints.sort(
      (a, b) => a.sequence_order - b.sequence_order,
    );
    const since = new Date(Date.now() - 6 * 3600_000);

    const segments: SegmentScore[] = [];
    let totalWeightedScore = 0;
    let totalWeight = 0;
    let totalReports = 0;
    let lastReportAt: Date | null = null;

    for (let i = 0; i < waypoints.length - 1; i++) {
      const from = waypoints[i];
      const to = waypoints[i + 1];

      const reports = await this.findReportsForSegment(
        corridor.id,
        from.name,
        to.name,
        since,
      );

      const normalTimeH = this.getNormalTime(corridor.code, from.name, to.name);
      const avgWaitMin = this.calculateAvgWaitTime(reports);
      const score = this.calculateCongestionScore(avgWaitMin, normalTimeH);

      segments.push({
        segmentFrom: from.name,
        segmentTo: to.name,
        segmentFromId: from.id,
        segmentToId: to.id,
        congestionScore: Math.round(score),
        avgWaitTimeMin: Math.round(avgWaitMin),
        reportCount: reports.length,
        normalTimeH,
        color: this.scoreToColor(score, reports.length),
      });

      // Pondération par le temps normal du segment
      totalWeightedScore += score * normalTimeH;
      totalWeight += normalTimeH;
      totalReports += reports.length;

      // Dernier report
      if (reports.length > 0) {
        const latest = reports[0].created_at;
        if (!lastReportAt || latest > lastReportAt) {
          lastReportAt = latest;
        }
      }
    }

    const globalScore = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;

    return {
      corridorCode: corridor.code,
      corridorName: corridor.name,
      globalScore: Math.round(globalScore),
      globalColor: this.scoreToColor(globalScore, totalReports),
      segments,
      totalReports,
      lastReportAt,
    };
  }

  // ─── Méthodes privées ──────────────────────────────────────

  /**
   * Trouve les reports associés à un segment.
   * Match par location_name contenant le nom du waypoint "from" ou "to".
   */
  private async findReportsForSegment(
    corridorId: string,
    fromName: string,
    toName: string,
    since: Date,
  ): Promise<CorridorReport[]> {
    return this.reportRepo
      .createQueryBuilder('r')
      .where('r.corridor_id = :corridorId', { corridorId })
      .andWhere('r.created_at >= :since', { since })
      .andWhere(
        '(r.location_name ILIKE :from OR r.location_name ILIKE :to)',
        {
          from: `%${this.simplifyName(fromName)}%`,
          to: `%${this.simplifyName(toName)}%`,
        },
      )
      .orderBy('r.created_at', 'DESC')
      .getMany();
  }

  /** Simplifie un nom pour le matching (retire parenthèses, "Port", etc.) */
  private simplifyName(name: string): string {
    return name
      .replace(/\s*\(.*?\)\s*/g, '')
      .replace(/^(Port de |Port )/i, '')
      .trim();
  }

  /**
   * Score de congestion :
   * Si pas de reports → 0 (gris, données insuffisantes)
   * Sinon : (avgWait / normalTime) × 100
   */
  private calculateCongestionScore(
    avgWaitMin: number,
    normalTimeH: number,
  ): number {
    if (normalTimeH <= 0) return 0;
    const normalTimeMin = normalTimeH * 60;
    if (avgWaitMin <= 0) return 100; // pas d'attente = score normal
    return (avgWaitMin / normalTimeMin) * 100 + 100; // 100 = baseline (normal)
  }

  private calculateAvgWaitTime(reports: CorridorReport[]): number {
    const withWait = reports.filter(
      (r) => r.wait_time_min !== null && r.wait_time_min !== undefined,
    );
    if (withWait.length === 0) return 0;
    const sum = withWait.reduce((acc, r) => acc + (r.wait_time_min || 0), 0);
    return sum / withWait.length;
  }

  /**
   * Couleur du segment :
   * - gray   : < 2 reports (données insuffisantes)
   * - green  : score < 120
   * - orange : 120 ≤ score < 180
   * - red    : score ≥ 180
   */
  private scoreToColor(
    score: number,
    reportCount: number,
  ): 'green' | 'orange' | 'red' | 'gray' {
    if (reportCount < 2) return 'gray';
    if (score < 120) return 'green';
    if (score < 180) return 'orange';
    return 'red';
  }

  /** Temps normal d'un segment en heures */
  private getNormalTime(
    corridorCode: string,
    fromName: string,
    toName: string,
  ): number {
    const corridorTimes = NORMAL_TIMES[corridorCode];
    if (!corridorTimes) return 2.0; // fallback 2h

    const key = `${fromName}->${toName}`;
    const simpleKey = `${this.simplifyName(fromName)}->${this.simplifyName(toName)}`;

    return corridorTimes[key] || corridorTimes[simpleKey] || 2.0;
  }

  private async saveIndicator(
    corridorId: string,
    fromId: string,
    toId: string,
    type: IndicatorType,
    value: number,
    sampleCount: number,
  ): Promise<void> {
    const indicator = this.indicatorRepo.create({
      corridor_id: corridorId,
      segment_from_id: fromId,
      segment_to_id: toId,
      indicator_type: type,
      value,
      sample_count: sampleCount,
      calculated_at: new Date(),
    });
    await this.indicatorRepo.save(indicator);
  }
}
