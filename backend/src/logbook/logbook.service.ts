import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogbookEntry } from './logbook-entry.entity';
import { CreateLogbookEntryDto } from './dto/create-logbook-entry.dto';
import { UpdateLogbookEntryDto } from './dto/update-logbook-entry.dto';
import { User } from '../users/user.entity';
import { Role } from '../common/decorators/roles.decorator';

@Injectable()
export class LogbookService {
  constructor(
    @InjectRepository(LogbookEntry)
    private logbookRepository: Repository<LogbookEntry>,
  ) {}

  async findAll(groupId?: string, week?: number): Promise<LogbookEntry[]> {
    const where: any = {};
    if (groupId) where.groupId = groupId;
    if (week) where.week = week;

    return this.logbookRepository.find({
      where,
      relations: ['group', 'createdBy'],
      order: { date: 'DESC' },
    });
  }

  async findOne(id: string): Promise<LogbookEntry> {
    const entry = await this.logbookRepository.findOne({
      where: { id },
      relations: ['group', 'createdBy'],
    });

    if (!entry) {
      throw new NotFoundException(`Logbook entry with ID ${id} not found`);
    }

    return entry;
  }

  async findByGroup(groupId: string): Promise<LogbookEntry[]> {
    return this.logbookRepository.find({
      where: { groupId },
      relations: ['group', 'createdBy'],
      order: { week: 'ASC', date: 'ASC' },
    });
  }

  async create(
    createLogbookEntryDto: CreateLogbookEntryDto,
    user: User,
  ): Promise<LogbookEntry> {
    const entry = this.logbookRepository.create({
      ...createLogbookEntryDto,
      createdById: user.id,
    });
    const saved = await this.logbookRepository.save(entry);
    return this.findOne(saved.id);
  }

  async update(
    id: string,
    updateLogbookEntryDto: UpdateLogbookEntryDto,
    user: User,
  ): Promise<LogbookEntry> {
    const entry = await this.findOne(id);

    if (user.role === Role.MAHASISWA && entry.createdById !== user.id) {
      throw new ForbiddenException('You can only update your own logbook entries');
    }

    Object.assign(entry, updateLogbookEntryDto);
    await this.logbookRepository.save(entry);
    return this.findOne(id);
  }

  async remove(id: string, user: User): Promise<void> {
    const entry = await this.findOne(id);

    if (user.role === Role.MAHASISWA && entry.createdById !== user.id) {
      throw new ForbiddenException('You can only delete your own logbook entries');
    }

    await this.logbookRepository.remove(entry);
  }
}
