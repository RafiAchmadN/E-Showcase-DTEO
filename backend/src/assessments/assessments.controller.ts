import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AssessmentsService } from './assessments.service';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Assessments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assessments')
export class AssessmentsController {
  constructor(private readonly assessmentsService: AssessmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all assessments' })
  @ApiQuery({ name: 'projectId', required: false })
  findAll(@Query('projectId') projectId?: string) {
    return this.assessmentsService.findAll(projectId);
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: 'Get assessments by project' })
  findByProject(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.assessmentsService.findByProject(projectId);
  }

  @Get('project/:projectId/average')
  @ApiOperation({ summary: 'Get average score for a project' })
  getProjectAverage(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.assessmentsService.getProjectAverage(projectId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get assessment by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.assessmentsService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.DOSEN)
  @ApiOperation({ summary: 'Create an assessment (Admin/Dosen)' })
  create(
    @Body() createAssessmentDto: CreateAssessmentDto,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.create(createAssessmentDto, user);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.DOSEN)
  @ApiOperation({ summary: 'Update an assessment (Admin/Dosen)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAssessmentDto: UpdateAssessmentDto,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.update(id, updateAssessmentDto, user);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.DOSEN)
  @ApiOperation({ summary: 'Delete an assessment (Admin/Dosen)' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.remove(id, user);
  }
}
