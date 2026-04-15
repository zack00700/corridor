import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Corridor } from './entities/corridor.entity';
import { CorridorWaypoint } from './entities/corridor-waypoint.entity';
import { CorridorReport } from './entities/corridor-report.entity';
import { CorridorIndicator } from './entities/corridor-indicator.entity';

@Injectable()
export class CorridorService {
  private readonly logger = new Logger(CorridorService.name);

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

  /** Retourne tous les corridors avec leurs waypoints */
  async findAll(): Promise<Corridor[]> {
    return this.corridorRepo.find({
      relations: ['waypoints', 'origin_port', 'origin_terminal'],
      order: { code: 'ASC' },
    });
  }

  /** Retourne un corridor par code (ex: COR-01) */
  async findByCode(code: string): Promise<Corridor | null> {
    return this.corridorRepo.findOne({
      where: { code },
      relations: ['waypoints', 'origin_port', 'origin_terminal'],
    });
  }

  /** Retourne les waypoints ordonnés d'un corridor */
  async getWaypoints(corridorId: string): Promise<CorridorWaypoint[]> {
    return this.waypointRepo.find({
      where: { corridor_id: corridorId },
      order: { sequence_order: 'ASC' },
    });
  }

  /** Derniers signalements sur un corridor */
  async getRecentReports(
    corridorId: string,
    hours = 6,
  ): Promise<CorridorReport[]> {
    const since = new Date(Date.now() - hours * 3600_000);
    return this.reportRepo
      .createQueryBuilder('r')
      .select([
        'r.id',
        'r.corridor_id',
        'r.report_type',
        'r.location',
        'r.location_name',
        'r.wait_time_min',
        'r.description',
        'r.confidence_score',
        'r.created_at',
      ]) // Sécurité : exclure reporter_phone_hash — jamais exposé au frontend
      .where('r.corridor_id = :corridorId', { corridorId })
      .andWhere('r.created_at >= :since', { since })
      .orderBy('r.created_at', 'DESC')
      .getMany();
  }

  /** Indicateurs courants par segment */
  async getCurrentIndicators(corridorId: string): Promise<CorridorIndicator[]> {
    return this.indicatorRepo
      .createQueryBuilder('i')
      .where('i.corridor_id = :corridorId', { corridorId })
      .orderBy('i.calculated_at', 'DESC')
      .distinctOn(['i.segment_from_id', 'i.segment_to_id', 'i.indicator_type'])
      .getMany();
  }
}
