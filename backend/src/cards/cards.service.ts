import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Card } from '../entities/card.entity';
import { User } from '../entities/user.entity';
import { CreateCardDto, UpdateCardDto } from './dto/card.dto';

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,
  ) {}

  async create(createCardDto: CreateCardDto, user: User): Promise<Card> {
    const card = this.cardRepository.create({
      ...createCardDto,
      ownerId: user.id,
    });

    return await this.cardRepository.save(card);
  }

  async findAll(user: User): Promise<Card[]> {
    const queryBuilder = this.cardRepository.createQueryBuilder('card')
      .leftJoinAndSelect('card.owner', 'owner')
      .leftJoinAndSelect('card.media', 'media')
      .orderBy('card.createdAt', 'DESC')
      .addOrderBy('media.isPrimary', 'DESC')
      .addOrderBy('media.createdAt', 'ASC');

    // If user is admin, return all cards
    if (user.hasRole('admin')) {
      return await queryBuilder.getMany();
    }

    // Otherwise, return only user's own cards
    return await queryBuilder
      .where('card.ownerId = :userId', { userId: user.id })
      .getMany();
  }

  async findOne(id: number, user: User): Promise<Card> {
    const card = await this.cardRepository.findOne({
      where: { id },
      relations: ['owner', 'media'],
    });

    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    // Only allow access if user is admin or owns the card
    if (!user.hasRole('admin') && card.ownerId !== user.id) {
      throw new ForbiddenException('You can only access your own cards');
    }

    return card;
  }

  async update(id: number, updateCardDto: UpdateCardDto, user: User): Promise<Card> {
    // Only admins can update cards
    if (!user.hasRole('admin')) {
      throw new ForbiddenException('Only admins can update cards');
    }

    const card = await this.cardRepository.findOne({ where: { id } });

    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    await this.cardRepository.update(id, updateCardDto);
    const updatedCard = await this.cardRepository.findOne({
      where: { id },
      relations: ['owner', 'media'],
    });

    if (!updatedCard) {
      throw new NotFoundException(`Card with ID ${id} not found after update`);
    }

    return updatedCard;
  }

  async remove(id: number, user: User): Promise<void> {
    // Only admins can delete cards
    if (!user.hasRole('admin')) {
      throw new ForbiddenException('Only admins can delete cards');
    }

    const card = await this.cardRepository.findOne({ where: { id } });

    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    await this.cardRepository.remove(card);
  }

  async findUserCards(userId: number, requestingUser: User): Promise<Card[]> {
    // Only admins can view other users' cards
    if (!requestingUser.hasRole('admin') && requestingUser.id !== userId) {
      throw new ForbiddenException('You can only view your own cards');
    }

    return await this.cardRepository.find({
      where: { ownerId: userId },
      relations: ['owner', 'media'],
    });
  }

  async findCardsForSale(): Promise<Card[]> {
    return await this.cardRepository.createQueryBuilder('card')
      .leftJoinAndSelect('card.owner', 'owner')
      .leftJoinAndSelect('card.media', 'media')
      .where('card.forSale = :forSale', { forSale: true })
      .andWhere('card.quantity > :quantity', { quantity: 0 })
      .orderBy('card.createdAt', 'DESC')
      .addOrderBy('media.isPrimary', 'DESC')
      .addOrderBy('media.createdAt', 'ASC')
      .getMany();
  }

  async findAvailableCards(): Promise<Card[]> {
    return await this.cardRepository.find({
      where: { forSale: true },
      relations: ['owner', 'media'],
      order: { name: 'ASC' },
    });
  }

  async toggleForSale(id: number, user: User): Promise<Card> {
    const card = await this.findOne(id, user);
    
    // Only the owner can toggle the for sale status
    if (card.ownerId !== user.id && !user.hasRole('admin')) {
      throw new ForbiddenException('You can only modify your own cards');
    }

    card.forSale = !card.forSale;
    return await this.cardRepository.save(card);
  }
}
