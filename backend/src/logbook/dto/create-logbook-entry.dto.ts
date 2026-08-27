import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { LogbookCategory } from '../logbook-entry.entity';

export class CreateLogbookEntryDto {
  @ApiProperty({ example: 'Weekly Progress Meeting' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Discussed project milestones and next steps' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: LogbookCategory })
  @IsEnum(LogbookCategory)
  @IsNotEmpty()
  category: LogbookCategory;

  @ApiProperty({ example: '2024-03-15' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  week: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  groupId: string;
}
