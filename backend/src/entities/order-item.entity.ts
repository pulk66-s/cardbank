import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Order } from './order.entity';
import { Card } from './card.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNumber()
  @Min(1)
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber()
  @Min(0)
  pricePerItem: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber()
  @Min(0)
  totalPrice: number;

  @Column()
  @IsNotEmpty()
  cardName: string;

  @Column({ nullable: true })
  cardDescription: string;

  @Column({ nullable: true })
  cardRarity: string;

  @Column({ nullable: true })
  cardSet: string;

  @Column({ nullable: true })
  cardCondition: string;

  @ManyToOne(() => Order, order => order.orderItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  orderId: number;

  @ManyToOne(() => Card, { nullable: true }) // nullable in case card is deleted later
  @JoinColumn({ name: 'cardId' })
  card: Card;

  @Column({ nullable: true })
  cardId: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
