import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart, CartStatus } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Card } from '../entities/card.entity';
import { AddToCartDto, UpdateCartItemDto, CartResponseDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,
  ) {}

  async getActiveCart(userId: number): Promise<CartResponseDto> {
    let cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['cartItems', 'cartItems.card'],
    });

    if (!cart) {
      cart = await this.createCart(userId);
    }

    return this.mapCartToResponseDto(cart);
  }

  async addToCart(userId: number, addToCartDto: AddToCartDto): Promise<CartResponseDto> {
    const { cardId, quantity } = addToCartDto;

    // Check if card exists and is available
    const card = await this.cardRepository.findOne({
      where: { id: cardId },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    if (card.quantity < quantity) {
      throw new BadRequestException('Not enough cards in stock');
    }

    // Get or create active cart
    let cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['cartItems'],
    });

    if (!cart) {
      cart = await this.createCart(userId);
    }

    // Check if item already exists in cart
    let cartItem = await this.cartItemRepository.findOne({
      where: { cartId: cart.id, cardId },
    });

    const pricePerItem = card.value || 0;

    if (cartItem) {
      // Update existing cart item
      cartItem.quantity += quantity;
      cartItem.totalPrice = cartItem.quantity * pricePerItem;
    } else {
      // Create new cart item
      cartItem = this.cartItemRepository.create({
        cartId: cart.id,
        cardId,
        quantity,
        pricePerItem,
        totalPrice: quantity * pricePerItem,
      });
    }

    await this.cartItemRepository.save(cartItem);
    await this.updateCartTotal(cart.id);

    return this.getActiveCart(userId);
  }

  async updateCartItem(userId: number, cartItemId: number, updateDto: UpdateCartItemDto): Promise<CartResponseDto> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId },
      relations: ['cart', 'card'],
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    if (cartItem.card.quantity < updateDto.quantity) {
      throw new BadRequestException('Not enough cards in stock');
    }

    cartItem.quantity = updateDto.quantity;
    cartItem.totalPrice = cartItem.quantity * cartItem.pricePerItem;

    await this.cartItemRepository.save(cartItem);
    await this.updateCartTotal(cartItem.cartId);

    return this.getActiveCart(userId);
  }

  async removeFromCart(userId: number, cartItemId: number): Promise<CartResponseDto> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId },
      relations: ['cart'],
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    const cartId = cartItem.cartId;
    await this.cartItemRepository.remove(cartItem);
    await this.updateCartTotal(cartId);

    return this.getActiveCart(userId);
  }

  async clearCart(userId: number): Promise<void> {
    const cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['cartItems'],
    });

    if (cart) {
      await this.cartItemRepository.remove(cart.cartItems);
      await this.updateCartTotal(cart.id);
    }
  }

  async getCartItemCount(userId: number): Promise<number> {
    const cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['cartItems'],
    });

    if (!cart) {
      return 0;
    }

    return cart.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  private async createCart(userId: number): Promise<Cart> {
    const cart = this.cartRepository.create({
      userId,
      status: CartStatus.ACTIVE,
      totalAmount: 0,
    });

    return this.cartRepository.save(cart);
  }

  private async updateCartTotal(cartId: number): Promise<void> {
    const cartItems = await this.cartItemRepository.find({
      where: { cartId },
    });

    const totalAmount = cartItems.reduce((total, item) => total + Number(item.totalPrice), 0);

    await this.cartRepository.update(cartId, { totalAmount });
  }

  private mapCartToResponseDto(cart: Cart): CartResponseDto {
    return {
      id: cart.id,
      status: cart.status,
      totalAmount: Number(cart.totalAmount),
      cartItems: cart.cartItems?.map(item => ({
        id: item.id,
        quantity: item.quantity,
        pricePerItem: Number(item.pricePerItem),
        totalPrice: Number(item.totalPrice),
        card: {
          id: item.card.id,
          name: item.card.name,
          description: item.card.description,
          value: Number(item.card.value),
          rarity: item.card.rarity,
          set: item.card.set,
          imageUrl: item.card.imageUrl,
          condition: item.card.condition,
        },
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })) || [],
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }
}
