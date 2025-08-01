import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/auth.decorators';
import { Public } from '../common/decorators/public.decorator';
import { GetUser } from '../common/decorators/user.decorator';
import { CardsService } from './cards.service';
import { CreateCardDto, UpdateCardDto, CardResponseDto } from './dto/card.dto';
import { User } from '../entities/user.entity';

@Controller('cards')
@UseGuards(JwtAuthGuard)
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  async create(
    @Body() createCardDto: CreateCardDto,
    @GetUser() user: User,
  ): Promise<CardResponseDto> {
    const card = await this.cardsService.create(createCardDto, user);
    return this.mapToResponseDto(card);
  }

  @Get('for-sale')
  @Public()
  async getCardsForSale(): Promise<CardResponseDto[]> {
    const cards = await this.cardsService.findCardsForSale();
    return cards.map(card => this.mapToResponseDto(card));
  }

  @Get('available')
  @Public()
  async getAvailableCards(): Promise<CardResponseDto[]> {
    const cards = await this.cardsService.findAvailableCards();
    return cards.map(card => this.mapToResponseDto(card));
  }
  
  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findAll(@GetUser() user: User): Promise<CardResponseDto[]> {
    const cards = await this.cardsService.findAll(user);
    return cards.map(card => this.mapToResponseDto(card));
  }

  @Get('my-cards')
  async findMyCards(@GetUser() user: User): Promise<CardResponseDto[]> {
    const cards = await this.cardsService.findUserCards(user.id, user);
    return cards.map(card => this.mapToResponseDto(card));
  }

  @Get('user/:userId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findUserCards(
    @Param('userId', ParseIntPipe) userId: number,
    @GetUser() user: User,
  ): Promise<CardResponseDto[]> {
    const cards = await this.cardsService.findUserCards(userId, user);
    return cards.map(card => this.mapToResponseDto(card));
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: User,
  ): Promise<CardResponseDto> {
    const card = await this.cardsService.findOne(id, user);
    return this.mapToResponseDto(card);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCardDto: UpdateCardDto,
    @GetUser() user: User,
  ): Promise<CardResponseDto> {
    const card = await this.cardsService.update(id, updateCardDto, user);
    return this.mapToResponseDto(card);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: User,
  ): Promise<{ message: string }> {
    await this.cardsService.remove(id, user);
    return { message: `Card with ID ${id} has been deleted` };
  }

  @Patch(':id/toggle-sale')
  async toggleForSale(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: User,
  ): Promise<CardResponseDto> {
    const card = await this.cardsService.toggleForSale(id, user);
    return this.mapToResponseDto(card);
  }

  private mapToResponseDto(card: any): CardResponseDto {
    return {
      id: card.id,
      name: card.name,
      description: card.description,
      value: card.value,
      verified: card.verified,
      rarity: card.rarity,
      set: card.set,
      imageUrl: card.imageUrl,
      condition: card.condition,
      quantity: card.quantity,
      forSale: card.forSale,
      notes: card.notes,
      ownerId: card.ownerId,
      owner: card.owner ? {
        id: card.owner.id,
        firstName: card.owner.firstName,
        lastName: card.owner.lastName,
        email: card.owner.email,
      } : undefined,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    };
  }
}
