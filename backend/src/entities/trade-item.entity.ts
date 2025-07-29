import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, IsEnum, Min } from 'class-validator';
import { Trade } from './trade.entity';
import { Card } from './card.entity';

export enum TradeItemType {
  OFFERING = 'offering',
  WANTING = 'wanting'
}

@Entity('trade_items')
export class TradeItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: TradeItemType
  })
  @IsEnum(TradeItemType)
  type: TradeItemType;

  @Column({ default: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ManyToOne(() => Trade, trade => trade.tradeItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tradeId' })
  trade: Trade;

  @Column()
  tradeId: number;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'cardId' })
  card: Card;

  @Column()
  cardId: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
