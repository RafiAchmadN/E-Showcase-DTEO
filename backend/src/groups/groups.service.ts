import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Group } from './group.entity';
import { User } from '../users/user.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { Role } from '../common/decorators/roles.decorator';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Group)
    private groupsRepository: Repository<Group>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll(): Promise<Group[]> {
    return this.groupsRepository.find({
      relations: ['supervisor', 'members', 'project'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Group> {
    const group = await this.groupsRepository.findOne({
      where: { id },
      relations: ['supervisor', 'members', 'project', 'documents', 'logbookEntries'],
    });

    if (!group) {
      throw new NotFoundException(`Group with ID ${id} not found`);
    }

    return group;
  }

  async findByUser(userId: string): Promise<Group[]> {
    return this.groupsRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.supervisor', 'supervisor')
      .leftJoinAndSelect('group.members', 'members')
      .leftJoinAndSelect('group.project', 'project')
      .where('supervisor.id = :userId', { userId })
      .orWhere('members.id = :userId', { userId })
      .orderBy('group.createdAt', 'DESC')
      .getMany();
  }

  async create(createGroupDto: CreateGroupDto): Promise<Group> {
    const { memberIds, ...groupData } = createGroupDto;

    const group = this.groupsRepository.create(groupData);
    const savedGroup = await this.groupsRepository.save(group);

    if (memberIds && memberIds.length > 0) {
      const members = await this.usersRepository.findBy({ id: In(memberIds) });
      savedGroup.members = members;
      await this.groupsRepository.save(savedGroup);
    }

    return this.findOne(savedGroup.id);
  }

  async update(id: string, updateGroupDto: UpdateGroupDto): Promise<Group> {
    const group = await this.findOne(id);
    const { memberIds, ...groupData } = updateGroupDto;

    Object.assign(group, groupData);
    await this.groupsRepository.save(group);

    if (memberIds !== undefined) {
      const members = await this.usersRepository.findBy({ id: In(memberIds) });
      group.members = members;
      await this.groupsRepository.save(group);
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const group = await this.findOne(id);
    await this.groupsRepository.remove(group);
  }
}
