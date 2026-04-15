import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WikiEntry } from './entities/wiki-entry.entity';

@Injectable()
export class WikiService {
  constructor(
    @InjectRepository(WikiEntry)
    private readonly wikiRepo: Repository<WikiEntry>,
  ) {}

  async findByCorridorAndCommodity(
    corridorId: string,
    commodityName?: string,
  ): Promise<WikiEntry[]> {
    const qb = this.wikiRepo
      .createQueryBuilder('w')
      .where('w.corridor_id = :corridorId', { corridorId });

    if (commodityName) {
      qb.andWhere('LOWER(w.commodity_name) LIKE LOWER(:name)', {
        name: `%${commodityName}%`,
      });
    }

    return qb.orderBy('w.commodity_name', 'ASC').getMany();
  }

  async findAll(): Promise<WikiEntry[]> {
    return this.wikiRepo.find({
      relations: ['corridor'],
      order: { commodity_name: 'ASC' },
    });
  }
}
