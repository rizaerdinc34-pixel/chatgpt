import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ReceiveSharpeningDto {
  @IsString()
  sharpeningId!: string;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsString()
  note?: string;
}
