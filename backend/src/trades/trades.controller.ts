import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TradesService } from './trades.service';
import { CreateTradeDto, UpdateTradeDto, TradeFilterDto } from './dto/trade.dto';
import { GetUser } from '../common/decorators/user.decorator';
import { User } from '../entities';
import { Public } from '../common/decorators/public.decorator';

@Controller('trades')
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() createTradeDto: CreateTradeDto, @GetUser() user: User) {
    return this.tradesService.create(createTradeDto, user.id);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  findAll(@Query() filters: TradeFilterDto) {
    return this.tradesService.findAll(filters);
  }

  @Get('public')
  @Public()
  findPublicTrades(@Query() filters: TradeFilterDto) {
    return this.tradesService.findAll({ ...filters, isPublic: true });
  }

  @Get('my-trades')
  @UseGuards(AuthGuard('jwt'))
  findMyTrades(@GetUser() user: User, @Query() filters: TradeFilterDto) {
    return this.tradesService.findAll({ ...filters, createdById: user.id });
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tradesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTradeDto: UpdateTradeDto,
    @GetUser() user: User,
  ) {
    return this.tradesService.update(id, updateTradeDto, user.id);
  }

  @Post(':id/accept')
  @UseGuards(AuthGuard('jwt'))
  acceptTrade(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tradesService.acceptTrade(id, user.id);
  }

  @Post(':id/complete')
  @UseGuards(AuthGuard('jwt'))
  completeTrade(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tradesService.completeTrade(id, user.id);
  }

  @Post(':id/cancel')
  @UseGuards(AuthGuard('jwt'))
  cancelTrade(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tradesService.cancelTrade(id, user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tradesService.remove(id, user.id);
  }
}
