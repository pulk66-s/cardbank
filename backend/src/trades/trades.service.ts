import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trade, TradeItem, TradeStatus, TradeItemType, Card } from '../entities';
import { CreateTradeDto, UpdateTradeDto, TradeFilterDto } from './dto/trade.dto';

@Injectable()
export class TradesService {
  constructor(
    @InjectRepository(Trade)
    private tradesRepository: Repository<Trade>,
    @InjectRepository(TradeItem)
    private tradeItemsRepository: Repository<TradeItem>,
    @InjectRepository(Card)
    private cardsRepository: Repository<Card>,
  ) {}

  async create(createTradeDto: CreateTradeDto, userId: number): Promise<Trade> {
    // Validate that all cards exist and belong to the user for offering items
    for (const item of createTradeDto.tradeItems) {
      const card = await this.cardsRepository.findOne({
        where: { id: item.cardId },
        relations: ['owner']
      });

      if (!card) {
        throw new NotFoundException(`Card with ID ${item.cardId} not found`);
      }

      // If user is offering a card, they must own it
      if (item.type === TradeItemType.OFFERING && card.ownerId !== userId) {
        throw new ForbiddenException(`You don't own the card with ID ${item.cardId}`);
      }

      // Check if user has enough quantity of the card
      if (item.type === TradeItemType.OFFERING && card.quantity < item.quantity) {
        throw new BadRequestException(`Insufficient quantity for card ${card.name}. Available: ${card.quantity}, Requested: ${item.quantity}`);
      }
    }

    const trade = this.tradesRepository.create({
      ...createTradeDto,
      createdById: userId,
      status: TradeStatus.PENDING,
    });

    const savedTrade = await this.tradesRepository.save(trade);

    // Create trade items
    const tradeItems = createTradeDto.tradeItems.map(item => 
      this.tradeItemsRepository.create({
        ...item,
        tradeId: savedTrade.id,
      })
    );

    await this.tradeItemsRepository.save(tradeItems);

    return this.findOne(savedTrade.id);
  }

  async findAll(filters: TradeFilterDto = {}): Promise<{ trades: Trade[], total: number }> {
    const { page = 1, limit = 10, ...otherFilters } = filters;
    const skip = (page - 1) * limit;

    const queryBuilder = this.tradesRepository.createQueryBuilder('trade')
      .leftJoinAndSelect('trade.createdBy', 'createdBy')
      .leftJoinAndSelect('trade.acceptedBy', 'acceptedBy')
      .leftJoinAndSelect('trade.tradeItems', 'tradeItems')
      .leftJoinAndSelect('tradeItems.card', 'card')
      .orderBy('trade.createdAt', 'DESC');

    if (otherFilters.status) {
      queryBuilder.andWhere('trade.status = :status', { status: otherFilters.status });
    }

    if (otherFilters.createdById) {
      queryBuilder.andWhere('trade.createdById = :createdById', { createdById: otherFilters.createdById });
    }

    if (otherFilters.isPublic !== undefined) {
      queryBuilder.andWhere('trade.isPublic = :isPublic', { isPublic: otherFilters.isPublic });
    }

    const [trades, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { trades, total };
  }

  async findOne(id: number): Promise<Trade> {
    const trade = await this.tradesRepository.findOne({
      where: { id },
      relations: [
        'createdBy',
        'acceptedBy',
        'tradeItems',
        'tradeItems.card',
        'tradeItems.card.owner'
      ],
    });

    if (!trade) {
      throw new NotFoundException(`Trade with ID ${id} not found`);
    }

    return trade;
  }

  async update(id: number, updateTradeDto: UpdateTradeDto, userId: number): Promise<Trade> {
    const trade = await this.findOne(id);

    // Only the creator can update the trade
    if (trade.createdById !== userId) {
      throw new ForbiddenException('You can only update your own trades');
    }

    // Can't update completed, accepted, or cancelled trades
    if ([TradeStatus.COMPLETED, TradeStatus.ACCEPTED, TradeStatus.CANCELLED].includes(trade.status)) {
      throw new BadRequestException('Cannot update a trade that is completed, accepted, or cancelled');
    }

    Object.assign(trade, updateTradeDto);
    return this.tradesRepository.save(trade);
  }

  async acceptTrade(id: number, userId: number): Promise<Trade> {
    const trade = await this.findOne(id);

    if (trade.status !== TradeStatus.PENDING) {
      throw new BadRequestException('Only pending trades can be accepted');
    }

    if (trade.createdById === userId) {
      throw new BadRequestException('You cannot accept your own trade');
    }

    // Validate that the accepting user has the wanted cards
    const wantedItems = trade.tradeItems.filter(item => item.type === TradeItemType.WANTING);
    
    for (const item of wantedItems) {
      const userCard = await this.cardsRepository.findOne({
        where: { id: item.cardId, ownerId: userId }
      });

      if (!userCard || userCard.quantity < item.quantity) {
        throw new BadRequestException(`You don't have enough of the card ${item.card.name} to complete this trade`);
      }
    }

    trade.status = TradeStatus.ACCEPTED;
    trade.acceptedById = userId;
    trade.acceptedAt = new Date();

    return this.tradesRepository.save(trade);
  }

  async completeTrade(id: number, userId: number): Promise<Trade> {
    const trade = await this.findOne(id);

    if (trade.status !== TradeStatus.ACCEPTED) {
      throw new BadRequestException('Only accepted trades can be completed');
    }

    // Only the creator or acceptor can complete the trade
    if (trade.createdById !== userId && trade.acceptedById !== userId) {
      throw new ForbiddenException('You are not authorized to complete this trade');
    }

    // Transfer the cards
    await this.transferCards(trade);

    trade.status = TradeStatus.COMPLETED;
    trade.completedAt = new Date();

    return this.tradesRepository.save(trade);
  }

  async cancelTrade(id: number, userId: number): Promise<Trade> {
    const trade = await this.findOne(id);

    // Only the creator can cancel the trade, and only if it's pending
    if (trade.createdById !== userId) {
      throw new ForbiddenException('You can only cancel your own trades');
    }

    if (trade.status !== TradeStatus.PENDING) {
      throw new BadRequestException('Only pending trades can be cancelled');
    }

    trade.status = TradeStatus.CANCELLED;
    return this.tradesRepository.save(trade);
  }

  async remove(id: number, userId: number): Promise<void> {
    const trade = await this.findOne(id);

    if (trade.createdById !== userId) {
      throw new ForbiddenException('You can only delete your own trades');
    }

    if (trade.status === TradeStatus.COMPLETED) {
      throw new BadRequestException('Cannot delete completed trades');
    }

    await this.tradesRepository.remove(trade);
  }

  private async transferCards(trade: Trade): Promise<void> {
    const offeringItems = trade.tradeItems.filter(item => item.type === TradeItemType.OFFERING);
    const wantingItems = trade.tradeItems.filter(item => item.type === TradeItemType.WANTING);

    // Transfer offered cards from creator to acceptor
    for (const item of offeringItems) {
      await this.transferCard(item.cardId, trade.createdById, trade.acceptedById, item.quantity);
    }

    // Transfer wanted cards from acceptor to creator
    for (const item of wantingItems) {
      await this.transferCard(item.cardId, trade.acceptedById, trade.createdById, item.quantity);
    }
  }

  private async transferCard(cardId: number, fromUserId: number, toUserId: number, quantity: number): Promise<void> {
    // Find the source card
    const sourceCard = await this.cardsRepository.findOne({
      where: { id: cardId, ownerId: fromUserId }
    });

    if (!sourceCard || sourceCard.quantity < quantity) {
      throw new BadRequestException('Insufficient card quantity for transfer');
    }

    // Check if the receiving user already has this card
    const existingCard = await this.cardsRepository.findOne({
      where: { 
        name: sourceCard.name,
        set: sourceCard.set,
        ownerId: toUserId
      }
    });

    if (existingCard) {
      // User already has this card, increase quantity
      existingCard.quantity += quantity;
      await this.cardsRepository.save(existingCard);
    } else {
      // Create new card for the receiving user
      const newCard = this.cardsRepository.create({
        ...sourceCard,
        id: undefined, // Let database generate new ID
        ownerId: toUserId,
        quantity: quantity,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await this.cardsRepository.save(newCard);
    }

    // Decrease quantity from source card
    sourceCard.quantity -= quantity;
    
    if (sourceCard.quantity === 0) {
      // Remove card if quantity reaches 0
      await this.cardsRepository.remove(sourceCard);
    } else {
      await this.cardsRepository.save(sourceCard);
    }
  }
}
