import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProjectImageDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  caption?: string;

  @ApiPropertyOptional()
  @IsOptional()
  order?: number;
}

export class CreateProjectFeatureDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;
}

export class CreateProjectToolDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateProjectDto {
  @ApiProperty({ example: 'IoT Smart Home System' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'A complete IoT-based smart home automation system' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'IoT' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: '2024' })
  @IsString()
  @IsNotEmpty()
  batchYear: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  supervisorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  groupId?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  memberIds?: string[];

  @ApiPropertyOptional({ type: [CreateProjectImageDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProjectImageDto)
  images?: CreateProjectImageDto[];

  @ApiPropertyOptional({ type: [CreateProjectFeatureDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProjectFeatureDto)
  features?: CreateProjectFeatureDto[];

  @ApiPropertyOptional({ type: [CreateProjectToolDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProjectToolDto)
  tools?: CreateProjectToolDto[];
}
