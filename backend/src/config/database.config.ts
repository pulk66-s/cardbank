import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User, Role, Permission, Card, Media, Trade, TradeItem, Cart, CartItem, Order, OrderItem } from '../entities';

export const databaseConfigFactory = (configService: ConfigService): TypeOrmModuleOptions => {
  console.log('Database config - Username:', configService.get<string>('DB_USERNAME'));
  console.log('Database config - Host:', configService.get<string>('DB_HOST'));
  console.log('Database config - Database:', configService.get<string>('DB_DATABASE'));
  
  return {
    type: 'mysql',
    host: configService.get<string>('DB_HOST') || 'localhost',
    port: configService.get<number>('DB_PORT') || 3306,
    username: configService.get<string>('DB_USERNAME') || 'cardbank_user',
    password: configService.get<string>('DB_PASSWORD') || 'cardbank_password',
    database: configService.get<string>('DB_DATABASE') || 'cardbank',
    entities: [User, Role, Permission, Card, Media, Trade, TradeItem, Cart, CartItem, Order, OrderItem],
    synchronize: configService.get<string>('NODE_ENV') === 'development',
    logging: configService.get<string>('NODE_ENV') === 'development',
  };
};
