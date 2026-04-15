import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IndicatorService } from './indicator.service';
import { AlertService } from './alert.service';

/**
 * Scheduler du Corridor Engine
 * - Recalcul des indicateurs toutes les 15 min
 * - Vérification et envoi des alertes après chaque recalcul
 */
@Injectable()
export class CorridorSchedulerService {
  private readonly logger = new Logger(CorridorSchedulerService.name);

  constructor(
    private readonly indicatorService: IndicatorService,
    private readonly alertService: AlertService,
  ) {}

  /**
   * Recalcul des indicateurs toutes les 15 minutes
   */
  @Cron(CronExpression.EVERY_MINUTE) // En dev: toutes les minutes pour tester
  async recalculateIndicators() {
    try {
      const count = await this.indicatorService.recalculateAll();
      if (count > 0) {
        this.logger.log(`Recalculated ${count} indicators`);

        // Vérifier les alertes après recalcul
        const alerts = await this.alertService.checkAndAlert();
        if (alerts > 0) {
          this.logger.warn(`Sent ${alerts} alerts`);
        }
      }
    } catch (err) {
      this.logger.error(`Scheduler error: ${(err as Error).message}`);
    }
  }
}
