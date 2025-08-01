import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, IsOptional, IsUrl, Min } from 'class-validator';
import { User } from './user.entity';

@Entity('cards')
export class Card {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  name: string;

  @Column({ nullable: true })
  @IsOptional()
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  value: number;

  @Column({ nullable: true })
  @IsOptional()
  rarity: string;

  @Column({ nullable: true })
  @IsOptional()
  set: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsUrl()
  imageUrl: string;

  @Column({ nullable: true })
  @IsOptional()
  condition: string;

  @Column({ default: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @Column({ default: false })
  forSale: boolean;

  @Column({ default: false })
  verified: boolean;

  @Column({ nullable: true })
  @IsOptional()
  verificationStatus: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notes: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column()
  ownerId: number;

  @OneToMany('Media', 'card', { cascade: true })
  media: any[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
