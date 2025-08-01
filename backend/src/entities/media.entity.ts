import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video'
}

@Entity('media')
export class Media {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  filename: string;

  @Column()
  originalName: string;

  @Column()
  mimetype: string;

  @Column({
    type: 'enum',
    enum: MediaType,
    default: MediaType.IMAGE
  })
  type: MediaType;

  @Column()
  size: number;

  @Column()
  url: string;

  @Column()
  bucketName: string;

  @Column()
  objectKey: string;

  @Column({ nullable: true })
  thumbnail?: string;

  @Column({ nullable: true })
  thumbnailObjectKey?: string;

  @Column({ default: false })
  isPrimary: boolean;

  @ManyToOne('Card', 'media', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cardId' })
  card: any;

  @Column()
  cardId: number;

  @CreateDateColumn()
  createdAt: Date;
}
