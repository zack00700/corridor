import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Corridor } from './entities/corridor.entity';
import { CorridorWaypoint } from './entities/corridor-waypoint.entity';
import { CorridorReport } from './entities/corridor-report.entity';
import { CorridorIndicator } from './entities/corridor-indicator.entity';
import { Subscriber } from '../whatsapp/entities/subscriber.entity';
import { CorridorService } from './corridor.service';
import { IndicatorService } from './indicator.service';
import { AlertService } from './alert.service';
import { RoutingService } from './routing.service';
import { CorridorSchedulerService } from './corridor-scheduler.service';
import { WhatsappModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Corridor,
      CorridorWaypoint,
      CorridorReport,
      CorridorIndicator,
      Subscriber,
    ]),
    forwardRef(() => WhatsappModule),
  ],
  providers: [
    CorridorService,
    IndicatorService,
    AlertService,
    RoutingService,
    CorridorSchedulerService,
  ],
  exports: [CorridorService, IndicatorService, RoutingService],
})
export class CorridorModule {}
