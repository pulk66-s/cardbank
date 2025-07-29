import { IsNotEmpty, IsOptional, IsArray, IsEnum, IsNumber, IsBoolean, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TradeStatus, TradeItemType } from '../../entities';

export class CreateTradeItemDto {
  @IsEnum(TradeItemType)
  type: TradeItemType;

  @IsNumber()
  cardId: number;

  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateTradeDto {
  @IsNotEmpty()
  title: string;

  @IsOptional()
  description?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTradeItemDto)
  tradeItems: CreateTradeItemDto[];

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean = true;
}

export class UpdateTradeDto {
  @IsOptional()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  @IsEnum(TradeStatus)
  status?: TradeStatus;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class TradeFilterDto {
  @IsOptional()
  @IsEnum(TradeStatus)
  status?: TradeStatus;

  @IsOptional()
  @IsNumber()
  createdById?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  limit?: number = 10;
}
