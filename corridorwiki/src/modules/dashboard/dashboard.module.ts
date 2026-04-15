import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { AisModule } from '../ais/ais.module';
import { CorridorModule } from '../corridor/corridor.module';
import { WikiModule } from '../wiki/wiki.module';
import { ShippingService } from '../ais/entities/shipping-service.entity';
import { Port } from '../ais/entities/port.entity';
import { Vessel } from '../ais/entities/vessel.entity';
import { VesselPosition } from '../ais/entities/vessel-position.entity';

@Module({
  imports: [
    AisModule,
    CorridorModule,
    WikiModule,
    TypeOrmModule.forFeature([ShippingService, Port, Vessel, VesselPosition]),
  ],
  controllers: [DashboardController],
})
export class DashboardModule {}
