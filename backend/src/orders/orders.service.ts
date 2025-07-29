import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus, PaymentStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Cart, CartStatus } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Card } from '../entities/card.entity';
import { CreateOrderDto, UpdateOrderStatusDto, UpdatePaymentStatusDto, OrderResponseDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,
  ) {}

  async createOrderFromCart(userId: number, createOrderDto: CreateOrderDto): Promise<OrderResponseDto> {
    // Get active cart with items
    const cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['cartItems', 'cartItems.card'],
    });

    if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Validate inventory before creating order
    for (const cartItem of cart.cartItems) {
      const card = await this.cardRepository.findOne({
        where: { id: cartItem.cardId },
      });

      if (!card) {
        throw new NotFoundException(`Card with ID ${cartItem.cardId} not found`);
      }

      if (card.quantity < cartItem.quantity) {
        throw new BadRequestException(`Not enough ${card.name} in stock. Available: ${card.quantity}, Requested: ${cartItem.quantity}`);
      }
    }

    // Generate order number
    const orderNumber = await this.generateOrderNumber();

    // Create order
    const order = this.orderRepository.create({
      orderNumber,
      userId,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      totalAmount: cart.totalAmount,
      shippingCost: 0, // Can be calculated based on shipping method
      taxAmount: 0, // Can be calculated based on location
      shippingAddress: createOrderDto.shippingAddress,
      billingAddress: createOrderDto.billingAddress,
      paymentMethod: createOrderDto.paymentMethod,
      notes: createOrderDto.notes,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Create order items and update card quantities
    const orderItems: OrderItem[] = [];
    for (const cartItem of cart.cartItems) {
      const orderItem = this.orderItemRepository.create({
        orderId: savedOrder.id,
        cardId: cartItem.cardId,
        quantity: cartItem.quantity,
        pricePerItem: cartItem.pricePerItem,
        totalPrice: cartItem.totalPrice,
        cardName: cartItem.card.name,
        cardDescription: cartItem.card.description,
        cardRarity: cartItem.card.rarity,
        cardSet: cartItem.card.set,
        cardCondition: cartItem.card.condition,
      });

      orderItems.push(orderItem);

      // Update card quantity
      await this.cardRepository.update(cartItem.cardId, {
        quantity: cartItem.card.quantity - cartItem.quantity,
      });
    }

    await this.orderItemRepository.save(orderItems);

    // Mark cart as completed and clear items
    await this.cartRepository.update(cart.id, { status: CartStatus.COMPLETED });
    await this.cartItemRepository.remove(cart.cartItems);

    // Return the complete order
    return this.getOrderById(userId, savedOrder.id);
  }

  async getOrderById(userId: number, orderId: number): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
      relations: ['orderItems', 'orderItems.card'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.mapOrderToResponseDto(order);
  }

  async getUserOrders(userId: number): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { userId },
      relations: ['orderItems', 'orderItems.card'],
      order: { createdAt: 'DESC' },
    });

    return orders.map(order => this.mapOrderToResponseDto(order));
  }

  async updateOrderStatus(orderId: number, updateDto: UpdateOrderStatusDto): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['orderItems', 'orderItems.card'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.update(orderId, { status: updateDto.status });

    return this.mapOrderToResponseDto({ ...order, status: updateDto.status });
  }

  async updatePaymentStatus(orderId: number, updateDto: UpdatePaymentStatusDto): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['orderItems', 'orderItems.card'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updateData: Partial<Order> = {
      paymentStatus: updateDto.paymentStatus,
    };

    if (updateDto.paymentTransactionId) {
      updateData.paymentTransactionId = updateDto.paymentTransactionId;
    }

    await this.orderRepository.update(orderId, updateData);

    return this.mapOrderToResponseDto({
      ...order,
      paymentStatus: updateDto.paymentStatus,
      paymentTransactionId: updateDto.paymentTransactionId || order.paymentTransactionId,
    });
  }

  async cancelOrder(userId: number, orderId: number): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
      relations: ['orderItems'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only pending orders can be cancelled');
    }

    // Restore card quantities
    for (const orderItem of order.orderItems) {
      if (orderItem.cardId) {
        const card = await this.cardRepository.findOne({
          where: { id: orderItem.cardId },
        });

        if (card) {
          await this.cardRepository.update(orderItem.cardId, {
            quantity: card.quantity + orderItem.quantity,
          });
        }
      }
    }

    await this.orderRepository.update(orderId, {
      status: OrderStatus.CANCELLED,
      paymentStatus: PaymentStatus.REFUNDED,
    });

    return this.getOrderById(userId, orderId);
  }

  private async generateOrderNumber(): Promise<string> {
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp}-${randomSuffix}`;
  }

  private mapOrderToResponseDto(order: Order): OrderResponseDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalAmount: Number(order.totalAmount),
      shippingCost: Number(order.shippingCost),
      taxAmount: Number(order.taxAmount),
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      paymentMethod: order.paymentMethod,
      paymentTransactionId: order.paymentTransactionId,
      notes: order.notes,
      orderItems: order.orderItems?.map(item => ({
        id: item.id,
        quantity: item.quantity,
        pricePerItem: Number(item.pricePerItem),
        totalPrice: Number(item.totalPrice),
        cardName: item.cardName,
        cardDescription: item.cardDescription,
        cardRarity: item.cardRarity,
        cardSet: item.cardSet,
        cardCondition: item.cardCondition,
        card: item.card ? {
          id: item.card.id,
          name: item.card.name,
          imageUrl: item.card.imageUrl,
        } : undefined,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })) || [],
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
