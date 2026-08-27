import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Project, ProjectStatus } from './project.entity';
import { ProjectImage } from './project-image.entity';
import { ProjectFeature } from './project-feature.entity';
import { ProjectTool } from './project-tool.entity';
import { User } from '../users/user.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';
import { Role } from '../common/decorators/roles.decorator';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    @InjectRepository(ProjectImage)
    private imagesRepository: Repository<ProjectImage>,
    @InjectRepository(ProjectFeature)
    private featuresRepository: Repository<ProjectFeature>,
    @InjectRepository(ProjectTool)
    private toolsRepository: Repository<ProjectTool>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll(query: ProjectQueryDto): Promise<PaginatedResponse<Project>> {
    const { page = 1, limit = 10, search, category, batchYear, status, sort } = query;

    const qb = this.projectsRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.supervisor', 'supervisor')
      .leftJoinAndSelect('project.members', 'members')
      .leftJoinAndSelect('project.group', 'group')
      .leftJoinAndSelect('project.images', 'images')
      .leftJoinAndSelect('project.features', 'features')
      .leftJoinAndSelect('project.tools', 'tools');

    if (search) {
      qb.andWhere(
        '(LOWER(project.title) LIKE LOWER(:search) OR LOWER(project.description) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (category) {
      qb.andWhere('project.category = :category', { category });
    }

    if (batchYear) {
      qb.andWhere('project.batchYear = :batchYear', { batchYear });
    }

    if (status) {
      qb.andWhere('project.status = :status', { status });
    }

    if (sort === 'oldest') {
      qb.orderBy('project.createdAt', 'ASC');
    } else if (sort === 'a-z') {
      qb.orderBy('project.title', 'ASC');
    } else {
      qb.orderBy('project.createdAt', 'DESC');
    }

    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectsRepository.findOne({
      where: { id },
      relations: ['supervisor', 'members', 'group', 'images', 'features', 'tools'],
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    return project;
  }

  async create(createProjectDto: CreateProjectDto, user: User): Promise<Project> {
    const { memberIds, images, features, tools, ...projectData } = createProjectDto;

    const project = this.projectsRepository.create(projectData);

    if (!project.supervisorId && user.role === Role.DOSEN) {
      project.supervisorId = user.id;
    }

    const savedProject = await this.projectsRepository.save(project);

    if (memberIds && memberIds.length > 0) {
      const members = await this.usersRepository.findBy({ id: In(memberIds) });
      savedProject.members = members;
      await this.projectsRepository.save(savedProject);
    }

    if (images && images.length > 0) {
      const imageEntities = images.map((img) =>
        this.imagesRepository.create({ ...img, projectId: savedProject.id }),
      );
      await this.imagesRepository.save(imageEntities);
    }

    if (features && features.length > 0) {
      const featureEntities = features.map((f) =>
        this.featuresRepository.create({ ...f, projectId: savedProject.id }),
      );
      await this.featuresRepository.save(featureEntities);
    }

    if (tools && tools.length > 0) {
      const toolEntities = tools.map((t) =>
        this.toolsRepository.create({ ...t, projectId: savedProject.id }),
      );
      await this.toolsRepository.save(toolEntities);
    }

    return this.findOne(savedProject.id);
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    user: User,
  ): Promise<Project> {
    const project = await this.findOne(id);

    if (
      user.role !== Role.ADMIN &&
      project.supervisorId !== user.id
    ) {
      const isMember = project.members?.some((m) => m.id === user.id);
      if (!isMember) {
        throw new ForbiddenException('You do not have permission to update this project');
      }
    }

    const { memberIds, images, features, tools, ...projectData } = updateProjectDto;

    Object.assign(project, projectData);
    await this.projectsRepository.save(project);

    if (memberIds !== undefined) {
      const members = await this.usersRepository.findBy({ id: In(memberIds) });
      project.members = members;
      await this.projectsRepository.save(project);
    }

    if (images !== undefined) {
      await this.imagesRepository.delete({ projectId: id });
      if (images.length > 0) {
        const imageEntities = images.map((img) =>
          this.imagesRepository.create({ ...img, projectId: id }),
        );
        await this.imagesRepository.save(imageEntities);
      }
    }

    if (features !== undefined) {
      await this.featuresRepository.delete({ projectId: id });
      if (features.length > 0) {
        const featureEntities = features.map((f) =>
          this.featuresRepository.create({ ...f, projectId: id }),
        );
        await this.featuresRepository.save(featureEntities);
      }
    }

    if (tools !== undefined) {
      await this.toolsRepository.delete({ projectId: id });
      if (tools.length > 0) {
        const toolEntities = tools.map((t) =>
          this.toolsRepository.create({ ...t, projectId: id }),
        );
        await this.toolsRepository.save(toolEntities);
      }
    }

    return this.findOne(id);
  }

  async updateStatus(
    id: string,
    status: ProjectStatus,
    user: User,
  ): Promise<Project> {
    const project = await this.findOne(id);

    if (user.role !== Role.ADMIN && user.role !== Role.DOSEN) {
      throw new ForbiddenException('Only admin or dosen can change project status');
    }

    project.status = status;
    await this.projectsRepository.save(project);
    return this.findOne(id);
  }

  async remove(id: string, user: User): Promise<void> {
    const project = await this.findOne(id);

    if (user.role !== Role.ADMIN && project.supervisorId !== user.id) {
      throw new ForbiddenException('You do not have permission to delete this project');
    }

    await this.projectsRepository.remove(project);
  }

  async findPublished(query: ProjectQueryDto): Promise<PaginatedResponse<Project>> {
    const modifiedQuery = { ...query, status: ProjectStatus.PUBLISHED };
    return this.findAll(modifiedQuery);
  }
}
