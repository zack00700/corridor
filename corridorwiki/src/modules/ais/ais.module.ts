import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Port } from './entities/port.entity';
import { Terminal } from './entities/terminal.entity';
import { ShippingService } from './entities/shipping-service.entity';
import { Vessel } from './entities/vessel.entity';
import { VesselPosition } from './entities/vessel-position.entity';
import { PortEvent } from './entities/port-event.entity';
import { AisService } from './ais.service';
import { AisParserService } from './ais-parser.service';
import { PortEventService } from './port-event.service';
import { TerminalDetectService } from './terminal-detect.service';
import { ServiceMatcherService } from './service-matcher.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Port,
      Terminal,
      ShippingService,
      Vessel,
      VesselPosition,
      PortEvent,
    ]),
  ],
  providers: [
    AisService,
    AisParserService,
    PortEventService,
    TerminalDetectService,
    ServiceMatcherService,
  ],
  exports: [AisService, PortEventService, TerminalDetectService, ServiceMatcherService],
})
export class AisModule {}
