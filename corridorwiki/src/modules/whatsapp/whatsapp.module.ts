import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappSimulatorController } from './whatsapp-simulator.controller';
import { WhatsappService } from './whatsapp.service';
import { MessageParserService } from './message-parser.service';
import { Subscriber } from './entities/subscriber.entity';
import { CorridorModule } from '../corridor/corridor.module';
import { CorridorReport } from '../corridor/entities/corridor-report.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscriber, CorridorReport]),
    forwardRef(() => CorridorModule),
  ],
  controllers: [WhatsappController, WhatsappSimulatorController],
  providers: [WhatsappService, MessageParserService],
  exports: [WhatsappService, MessageParserService],
})
export class WhatsappModule {}
