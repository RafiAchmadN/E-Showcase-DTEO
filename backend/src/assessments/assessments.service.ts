import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from './assessment.entity';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { User } from '../users/user.entity';
import { Role } from '../common/decorators/roles.decorator';

@Injectable()
export class AssessmentsService {
  constructor(
    @InjectRepository(Assessment)
    private assessmentsRepository: Repository<Assessment>,
  ) {}

  async findAll(projectId?: string): Promise<Assessment[]> {
    const where: any = {};
    if (projectId) where.projectId = projectId;

    return this.assessmentsRepository.find({
      where,
      relations: ['project', 'assessor'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Assessment> {
    const assessment = await this.assessmentsRepository.findOne({
      where: { id },
      relations: ['project', 'assessor'],
    });

    if (!assessment) {
      throw new NotFoundException(`Assessment with ID ${id} not found`);
    }

    return assessment;
  }

  async findByProject(projectId: string): Promise<Assessment[]> {
    return this.assessmentsRepository.find({
      where: { projectId },
      relations: ['project', 'assessor'],
      order: { createdAt: 'DESC' },
    });
  }

  async create(
    createAssessmentDto: CreateAssessmentDto,
    user: User,
  ): Promise<Assessment> {
    if (user.role !== Role.ADMIN && user.role !== Role.DOSEN) {
      throw new ForbiddenException('Only admin or dosen can create assessments');
    }

    const assessment = this.assessmentsRepository.create({
      ...createAssessmentDto,
      assessorId: user.id,
    });
    const saved = await this.assessmentsRepository.save(assessment);
    return this.findOne(saved.id);
  }

  async update(
    id: string,
    updateAssessmentDto: UpdateAssessmentDto,
    user: User,
  ): Promise<Assessment> {
    const assessment = await this.findOne(id);

    if (user.role !== Role.ADMIN && assessment.assessorId !== user.id) {
      throw new ForbiddenException('You can only update your own assessments');
    }

    Object.assign(assessment, updateAssessmentDto);
    await this.assessmentsRepository.save(assessment);
    return this.findOne(id);
  }

  async remove(id: string, user: User): Promise<void> {
    const assessment = await this.findOne(id);

    if (user.role !== Role.ADMIN && assessment.assessorId !== user.id) {
      throw new ForbiddenException('You can only delete your own assessments');
    }

    await this.assessmentsRepository.remove(assessment);
  }

  async getProjectAverage(projectId: string): Promise<{ average: number; count: number }> {
    const result = await this.assessmentsRepository
      .createQueryBuilder('assessment')
      .select('AVG(assessment.score)', 'average')
      .addSelect('COUNT(assessment.id)', 'count')
      .where('assessment.projectId = :projectId', { projectId })
      .getRawOne();

    return {
      average: result.average ? parseFloat(result.average) : 0,
      count: parseInt(result.count, 10),
    };
  }
}
