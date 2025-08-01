import { IsNotEmpty, IsOptional, IsNumber, IsUrl, IsBoolean, Min } from 'class-validator';
import { MediaResponseDto } from '../../media/dto/media.dto';

export class CreateCardDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;

  @IsOptional()
  rarity?: string;

  @IsOptional()
  set?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  condition?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsBoolean()
  forSale?: boolean;

  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @IsOptional()
  verificationStatus?: string;

  @IsOptional()
  notes?: string;
}

export class UpdateCardDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;

  @IsOptional()
  rarity?: string;

  @IsOptional()
  set?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  condition?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsBoolean()
  forSale?: boolean;

  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @IsOptional()
  verificationStatus?: string;

  @IsOptional()
  notes?: string;
}

export class CardResponseDto {
  id: number;
  name: string;
  description?: string;
  value?: number;
  rarity?: string;
  set?: string;
  imageUrl?: string;
  condition?: string;
  quantity: number;
  forSale: boolean;
  verified: boolean;
  verificationStatus?: string;
  notes?: string;
  ownerId: number;
  owner?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  media?: MediaResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}
