import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateAssessmentDto {
  @ApiProperty({ example: 85.5 })
  @IsNumber()
  @Min(0)
  @Max(100)
  score: number;

  @ApiPropertyOptional({ example: 'Good implementation of IoT concepts' })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiPropertyOptional({
    example: { innovation: 20, implementation: 30, presentation: 25, documentation: 25 },
  })
  @IsOptional()
  @IsObject()
  criteria?: Record<string, any>;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  projectId: string;
}
