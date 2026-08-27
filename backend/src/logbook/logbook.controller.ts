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
import { LogbookService } from './logbook.service';
import { CreateLogbookEntryDto } from './dto/create-logbook-entry.dto';
import { UpdateLogbookEntryDto } from './dto/update-logbook-entry.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Logbook')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('logbook')
export class LogbookController {
  constructor(private readonly logbookService: LogbookService) {}

  @Get()
  @ApiOperation({ summary: 'Get all logbook entries' })
  @ApiQuery({ name: 'groupId', required: false })
  @ApiQuery({ name: 'week', required: false, type: Number })
  findAll(
    @Query('groupId') groupId?: string,
    @Query('week') week?: number,
  ) {
    return this.logbookService.findAll(groupId, week ? +week : undefined);
  }

  @Get('group/:groupId')
  @ApiOperation({ summary: 'Get logbook entries by group' })
  findByGroup(@Param('groupId', ParseUUIDPipe) groupId: string) {
    return this.logbookService.findByGroup(groupId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get logbook entry by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.logbookService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new logbook entry' })
  create(
    @Body() createLogbookEntryDto: CreateLogbookEntryDto,
    @CurrentUser() user: User,
  ) {
    return this.logbookService.create(createLogbookEntryDto, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a logbook entry' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLogbookEntryDto: UpdateLogbookEntryDto,
    @CurrentUser() user: User,
  ) {
    return this.logbookService.update(id, updateLogbookEntryDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a logbook entry' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.logbookService.remove(id, user);
  }
}
