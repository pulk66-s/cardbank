import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto, CartResponseDto } from './dto/cart.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Request() req): Promise<CartResponseDto> {
    return this.cartService.getActiveCart(req.user.id);
  }

  @Get('count')
  async getCartItemCount(@Request() req): Promise<{ count: number }> {
    const count = await this.cartService.getCartItemCount(req.user.id);
    return { count };
  }

  @Post('add')
  async addToCart(
    @Request() req,
    @Body() addToCartDto: AddToCartDto,
  ): Promise<CartResponseDto> {
    return this.cartService.addToCart(req.user.id, addToCartDto);
  }

  @Put('items/:cartItemId')
  async updateCartItem(
    @Request() req,
    @Param('cartItemId', ParseIntPipe) cartItemId: number,
    @Body() updateDto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    return this.cartService.updateCartItem(req.user.id, cartItemId, updateDto);
  }

  @Delete('items/:cartItemId')
  async removeFromCart(
    @Request() req,
    @Param('cartItemId', ParseIntPipe) cartItemId: number,
  ): Promise<CartResponseDto> {
    return this.cartService.removeFromCart(req.user.id, cartItemId);
  }

  @Delete('clear')
  async clearCart(@Request() req): Promise<{ message: string }> {
    await this.cartService.clearCart(req.user.id);
    return { message: 'Cart cleared successfully' };
  }
}
