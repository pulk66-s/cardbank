import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum, Min } from 'class-validator';
import { OrderStatus, PaymentStatus } from '../../entities/order.entity';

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

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus)
  paymentStatus: PaymentStatus;

  @IsOptional()
  @IsString()
  paymentTransactionId?: string;
}

export class OrderResponseDto {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  shippingCost: number;
  taxAmount: number;
  shippingAddress?: string;
  billingAddress?: string;
  paymentMethod?: string;
  paymentTransactionId?: string;
  notes?: string;
  orderItems: OrderItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class OrderItemResponseDto {
  id: number;
  quantity: number;
  pricePerItem: number;
  totalPrice: number;
  cardName: string;
  cardDescription?: string;
  cardRarity?: string;
  cardSet?: string;
  cardCondition?: string;
  card?: {
    id: number;
    name: string;
    imageUrl?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
