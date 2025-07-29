import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, IsEnum } from 'class-validator';
import { CartStatus } from '../../entities/cart.entity';

export class AddToCartDto {
  @IsNotEmpty()
  @IsNumber()
  cardId: number;

  @IsNumber()
  @Min(1)
  quantity: number;
}

export class UpdateCartItemDto {
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  shippingAddress?: string;

  @IsOptional()
  @IsString()
  billingAddress?: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateCartStatusDto {
  @IsEnum(CartStatus)
  status: CartStatus;
}

export class CartResponseDto {
  id: number;
  status: CartStatus;
  totalAmount: number;
  cartItems: CartItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class CartItemResponseDto {
  id: number;
  quantity: number;
  pricePerItem: number;
  totalPrice: number;
  card: {
    id: number;
    name: string;
    description?: string;
    value?: number;
    rarity?: string;
    set?: string;
    imageUrl?: string;
    condition?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
