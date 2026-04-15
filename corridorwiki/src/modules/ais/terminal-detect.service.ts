import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Terminal } from './entities/terminal.entity';

/**
 * Détection du terminal d'accostage par géofencing
 * Utilise ST_Contains PostGIS pour vérifier si la position du navire
 * est dans le polygone géofence d'un terminal
 */
@Injectable()
export class TerminalDetectService {
  private readonly logger = new Logger(TerminalDetectService.name);

  constructor(
    @InjectRepository(Terminal)
    private readonly terminalRepo: Repository<Terminal>,
  ) {}

  /**
   * Identifie le terminal contenant le point (lat, lon)
   * Retourne null si aucun terminal ne matche (navire en rade)
   */
  async detectTerminal(
    lat: number,
    lon: number,
  ): Promise<Terminal | null> {
    const result = await this.terminalRepo
      .createQueryBuilder('t')
      .where(
        'ST_Contains(t.geofence_polygon, ST_SetSRID(ST_MakePoint(:lon, :lat), 4326))',
        { lat, lon },
      )
      .getOne();

    if (result) {
      this.logger.debug(
        `Terminal detected: ${result.name} for position [${lat}, ${lon}]`,
      );
    }

    return result;
  }

  /**
   * Retourne tous les terminaux d'un port donné
   */
  async getTerminalsByPort(portId: string): Promise<Terminal[]> {
    return this.terminalRepo.find({ where: { port_id: portId } });
  }
}
