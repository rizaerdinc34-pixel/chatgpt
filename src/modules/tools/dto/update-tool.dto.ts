import { IsEnum, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { ToolStatus } from '../../../types/enums';

export class UpdateToolDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  toolNumber?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  diameterMm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  radiusMm?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  fluteCount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  material?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  helixLengthMm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shaftLengthMm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  overallLengthMm?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  brand?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  minStock?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  criticalStock?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @IsOptional()
  @IsEnum(ToolStatus)
  status?: ToolStatus;

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsString()
  barcode?: string;
}
