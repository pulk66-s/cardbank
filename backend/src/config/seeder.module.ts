import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeder.service';
import { Role, Permission, User, Card, Media, Trade, Order, Cart, TradeItem, OrderItem, CartItem } from '../entities';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, User, Card, Media, Trade, Order, Cart, TradeItem, OrderItem, CartItem]),
    StorageModule
  ],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
