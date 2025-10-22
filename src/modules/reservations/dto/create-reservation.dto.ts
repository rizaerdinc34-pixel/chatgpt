import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateReservationDto {
  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;

  @IsOptional()
  @IsString()
  workOrderId?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
