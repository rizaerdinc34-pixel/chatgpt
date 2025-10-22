import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateWorkOrderDto {
  @IsString()
  @MaxLength(80)
  number!: string;

  @IsString()
  @MaxLength(160)
  partName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  customer?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  operation?: string;

  @IsOptional()
  @IsDateString()
  plannedDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  status?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
