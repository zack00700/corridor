import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WikiEntry } from './entities/wiki-entry.entity';
import { WikiService } from './wiki.service';

@Module({
  imports: [TypeOrmModule.forFeature([WikiEntry])],
  providers: [WikiService],
  exports: [WikiService],
})
export class WikiModule {}
