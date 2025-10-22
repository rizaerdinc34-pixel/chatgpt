import { IsDateString, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class SendSharpeningDto {
  @IsString()
  toolId!: string;

  @IsOptional()
  @IsString()
  vendorId?: string;

  @IsDateString()
  sentAt!: string;

  @IsOptional()
  @IsDateString()
  expectedReturnAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  trackingNumber?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsString()
  note?: string;
}
