import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto, UpdatePaymentStatusDto, OrderResponseDto } from './dto/order.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async createOrder(
    @Request() req,
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.createOrderFromCart(req.user.id, createOrderDto);
  }

  @Get()
  async getUserOrders(@Request() req): Promise<OrderResponseDto[]> {
    return this.ordersService.getUserOrders(req.user.id);
  }

  @Get(':orderId')
  async getOrder(
    @Request() req,
    @Param('orderId', ParseIntPipe) orderId: number,
  ): Promise<OrderResponseDto> {
    return this.ordersService.getOrderById(req.user.id, orderId);
  }

  @Put(':orderId/status')
  async updateOrderStatus(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() updateDto: UpdateOrderStatusDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.updateOrderStatus(orderId, updateDto);
  }

  @Put(':orderId/payment-status')
  async updatePaymentStatus(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() updateDto: UpdatePaymentStatusDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.updatePaymentStatus(orderId, updateDto);
  }

  @Put(':orderId/cancel')
  async cancelOrder(
    @Request() req,
    @Param('orderId', ParseIntPipe) orderId: number,
  ): Promise<OrderResponseDto> {
    return this.ordersService.cancelOrder(req.user.id, orderId);
  }
}
