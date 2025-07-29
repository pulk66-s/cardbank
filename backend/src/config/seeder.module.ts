import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeder.service';
import { Role, Permission, User, Card, Trade, Order, Cart, TradeItem, OrderItem, CartItem } from '../entities';

@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission, User, Card, Trade, Order, Cart, TradeItem, OrderItem, CartItem])],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
