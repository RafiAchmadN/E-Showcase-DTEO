import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateGroupDto {
  @ApiProperty({ example: 'Group A - IoT' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Ganjil 2024/2025' })
  @IsString()
  @IsNotEmpty()
  semester: string;

  @ApiProperty({ example: 'Teknik Elektro Otomasi' })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  supervisorId?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  memberIds?: string[];
}
