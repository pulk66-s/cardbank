import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, Permission, User, Card, Trade, Order, Cart, TradeItem, OrderItem, CartItem, Media } from '../entities';
import { TradeStatus } from '../entities/trade.entity';
import { OrderStatus, PaymentStatus } from '../entities/order.entity';
import { MediaType } from '../entities/media.entity';
import { BucketStorageService } from '../storage/bucket-storage.service';
import { ThumbnailService } from '../storage/thumbnail.service';
import { SampleMediaGenerator } from './sample-media-generator';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    @InjectRepository(Trade)
    private tradeRepository: Repository<Trade>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(TradeItem)
    private tradeItemRepository: Repository<TradeItem>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    private bucketStorageService: BucketStorageService,
    private thumbnailService: ThumbnailService,
  ) {}

  async onApplicationBootstrap() {
    await this.createPermissions();
    await this.createRoles();
    await this.createSampleUsers();
    await this.createSampleCards();
    await this.createSampleMedia();
    await this.createSampleTrades();
    await this.createSampleOrders();
    await this.createSampleCarts();
  }

  private async createPermissions() {
    const permissions = [
      { name: 'read:users', description: 'Read user data' },
      { name: 'write:users', description: 'Create and update users' },
      { name: 'delete:users', description: 'Delete users' },
      { name: 'read:cards', description: 'Read card data' },
      { name: 'write:cards', description: 'Create and update cards' },
      { name: 'delete:cards', description: 'Delete cards' },
      { name: 'admin:all', description: 'Full admin access' },
    ];

    for (const permissionData of permissions) {
      const existingPermission = await this.permissionRepository.findOne({
        where: { name: permissionData.name }
      });

      if (!existingPermission) {
        const permission = this.permissionRepository.create(permissionData);
        await this.permissionRepository.save(permission);
        console.log(`Created permission: ${permissionData.name}`);
      }
    }
  }

  private async createRoles() {
    const roles = [
      {
        name: 'admin',
        description: 'Administrator with full access',
        permissions: ['admin:all', 'read:users', 'write:users', 'delete:users', 'read:cards', 'write:cards', 'delete:cards']
      },
      {
        name: 'user',
        description: 'Regular user',
        permissions: ['read:cards']
      },
      {
        name: 'moderator',
        description: 'Moderator with limited admin access',
        permissions: ['read:users', 'read:cards', 'write:cards']
      }
    ];

    for (const roleData of roles) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: roleData.name },
        relations: ['permissions']
      });

      if (!existingRole) {
        const permissions = await this.permissionRepository.find({
          where: roleData.permissions.map(name => ({ name }))
        });

        const role = this.roleRepository.create({
          name: roleData.name,
          description: roleData.description,
          permissions
        });

        await this.roleRepository.save(role);
        console.log(`Created role: ${roleData.name}`);
      }
    }
  }

  private async createSampleUsers() {
    // Get roles
    const adminRole = await this.roleRepository.findOne({
      where: { name: 'admin' },
      relations: ['permissions']
    });
    
    const userRole = await this.roleRepository.findOne({
      where: { name: 'user' },
      relations: ['permissions']
    });

    const moderatorRole = await this.roleRepository.findOne({
      where: { name: 'moderator' },
      relations: ['permissions']
    });

    if (!userRole) {
      console.log('User role not found, skipping user creation');
      return;
    }

    const sampleUsers = [
      {
        email: 'admin@cardbank.com',
        firstName: 'Admin',
        lastName: 'User',
        password: 'admin123',
        roles: [adminRole].filter(Boolean),
      },
      {
        email: 'moderator@cardbank.com',
        firstName: 'Mod',
        lastName: 'User',
        password: 'mod123',
        roles: [moderatorRole].filter(Boolean),
      },
      {
        email: 'seller@example.com',
        firstName: 'Card',
        lastName: 'Seller',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'buyer@example.com',
        firstName: 'Card',
        lastName: 'Buyer',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'trader@example.com',
        firstName: 'Active',
        lastName: 'Trader',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'collector@example.com',
        firstName: 'Card',
        lastName: 'Collector',
        password: 'password123',
        roles: [userRole],
      },
      // Additional diverse users for trading
      {
        email: 'alex.martinez@email.com',
        firstName: 'Alex',
        lastName: 'Martinez',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'sarah.wilson@email.com',
        firstName: 'Sarah',
        lastName: 'Wilson',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'mike.johnson@email.com',
        firstName: 'Mike',
        lastName: 'Johnson',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'emma.brown@email.com',
        firstName: 'Emma',
        lastName: 'Brown',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'david.garcia@email.com',
        firstName: 'David',
        lastName: 'Garcia',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'lisa.taylor@email.com',
        firstName: 'Lisa',
        lastName: 'Taylor',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'james.anderson@email.com',
        firstName: 'James',
        lastName: 'Anderson',
        password: 'password123',
        roles: [userRole],
      },
      {
        email: 'maria.rodriguez@email.com',
        firstName: 'Maria',
        lastName: 'Rodriguez',
        password: 'password123',
        roles: [userRole],
      }
    ];

    for (const userData of sampleUsers) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email }
      });

      if (!existingUser) {
        const { roles, ...userDataWithoutRoles } = userData;
        const user = this.userRepository.create({
          ...userDataWithoutRoles,
          roles: roles.filter(role => role !== null) as Role[]
        });
        await this.userRepository.save(user);
        console.log(`Created sample user: ${userData.email}`);
      }
    }
  }

  private async createSampleCards() {
    const users = await this.userRepository.find({
      where: [
        { email: 'seller@example.com' },
        { email: 'trader@example.com' },
        { email: 'collector@example.com' },
        { email: 'alex.martinez@email.com' },
        { email: 'sarah.wilson@email.com' },
        { email: 'mike.johnson@email.com' },
        { email: 'emma.brown@email.com' },
        { email: 'david.garcia@email.com' },
        { email: 'lisa.taylor@email.com' },
        { email: 'james.anderson@email.com' },
        { email: 'maria.rodriguez@email.com' }
      ]
    });

    if (users.length < 3) {
      console.log('Required users not found, skipping card creation');
      return;
    }

    const sampleCards = [
      // Seller's high-value cards
      {
        name: 'Black Lotus',
        description: 'A rare and powerful artifact card',
        value: 25000.00,
        rarity: 'Mythic Rare',
        set: 'Alpha',
        condition: 'Near Mint',
        quantity: 1,
        forSale: true,
        ownerId: users[0]?.id,
        notes: 'Extremely rare card from the Alpha set'
      },
      {
        name: 'Mox Ruby',
        description: 'Add one red mana to your mana pool',
        value: 8000.00,
        rarity: 'Rare',
        set: 'Alpha',
        condition: 'Moderately Played',
        quantity: 1,
        forSale: true,
        ownerId: users[0]?.id,
      },
      {
        name: 'Ancestral Recall',
        description: 'Target player draws three cards',
        value: 12000.00,
        rarity: 'Rare',
        set: 'Alpha',
        condition: 'Near Mint',
        quantity: 1,
        forSale: true,
        ownerId: users[0]?.id,
      },
      // Trader's diverse collection
      {
        name: 'Lightning Bolt',
        description: 'Deal 3 damage to any target',
        value: 15.50,
        rarity: 'Common',
        set: 'Beta',
        condition: 'Lightly Played',
        quantity: 5,
        forSale: false,
        ownerId: users[1]?.id,
      },
      {
        name: 'Serra Angel',
        description: 'Flying, vigilance',
        value: 45.00,
        rarity: 'Uncommon',
        set: 'Alpha',
        condition: 'Near Mint',
        quantity: 2,
        forSale: false,
        ownerId: users[1]?.id,
        notes: 'Available for trade only'
      },
      {
        name: 'Counterspell',
        description: 'Counter target spell',
        value: 25.00,
        rarity: 'Common',
        set: 'Alpha',
        condition: 'Lightly Played',
        quantity: 3,
        forSale: true,
        ownerId: users[1]?.id,
      },
      // Collector's premium collection  
      {
        name: 'Time Walk',
        description: 'Take an extra turn after this one',
        value: 15000.00,
        rarity: 'Rare',
        set: 'Alpha',
        condition: 'Near Mint',
        quantity: 1,
        forSale: false,
        ownerId: users[2]?.id,
        notes: 'Personal collection - not for sale'
      },
      {
        name: 'Shivan Dragon',
        description: 'Flying creature with firebreathing',
        value: 150.00,
        rarity: 'Rare',
        set: 'Alpha',
        condition: 'Good',
        quantity: 1,
        forSale: true,
        ownerId: users[2]?.id,
      },
      // Modern staples distributed among users
      {
        name: 'Tarmogoyf',
        description: 'Tarmogoyf\'s power is equal to the number of different card types among cards in all graveyards',
        value: 120.00,
        rarity: 'Rare',
        set: 'Future Sight',
        condition: 'Near Mint',
        quantity: 2,
        forSale: true,
        ownerId: users[3]?.id,
      },
      {
        name: 'Snapcaster Mage',
        description: 'Flash, when enters give target instant or sorcery flashback',
        value: 35.00,
        rarity: 'Rare',
        set: 'Innistrad',
        condition: 'Near Mint',
        quantity: 4,
        forSale: false,
        ownerId: users[4]?.id,
      },
      {
        name: 'Force of Will',
        description: 'You may pay 1 life and exile a blue card from your hand rather than pay this spell\'s mana cost',
        value: 85.00,
        rarity: 'Uncommon',
        set: 'Alliances',
        condition: 'Near Mint',
        quantity: 2,
        forSale: false,
        ownerId: users[5]?.id,
      },
      {
        name: 'Wasteland',
        description: 'Destroy target nonbasic land',
        value: 45.00,
        rarity: 'Uncommon',
        set: 'Tempest',
        condition: 'Lightly Played',
        quantity: 3,
        forSale: true,
        ownerId: users[6]?.id,
      },
      {
        name: 'Scalding Tarn',
        description: 'Fetch land that can get Island or Mountain',
        value: 75.00,
        rarity: 'Rare',
        set: 'Zendikar',
        condition: 'Near Mint',
        quantity: 2,
        forSale: false,
        ownerId: users[7]?.id,
      },
      {
        name: 'Jace, the Mind Sculptor',
        description: 'Powerful planeswalker with card selection abilities',
        value: 95.00,
        rarity: 'Mythic Rare',
        set: 'Worldwake',
        condition: 'Near Mint',
        quantity: 1,
        forSale: true,
        ownerId: users[8]?.id,
      },
      {
        name: 'Dark Confidant',
        description: 'At the beginning of your upkeep, reveal the top card of your library and put that card into your hand',
        value: 55.00,
        rarity: 'Rare',
        set: 'Ravnica',
        condition: 'Near Mint',
        quantity: 2,
        forSale: false,
        ownerId: users[9]?.id,
      },
      {
        name: 'Liliana of the Veil',
        description: 'Powerful planeswalker with discard and sacrifice effects',
        value: 70.00,
        rarity: 'Mythic Rare',
        set: 'Innistrad',
        condition: 'Near Mint',
        quantity: 1,
        forSale: true,
        ownerId: users[10]?.id,
      },
      // Additional cards for variety
      {
        name: 'Mana Crypt',
        description: 'Powerful but risky mana acceleration',
        value: 180.00,
        rarity: 'Rare',
        set: 'Eternal Masters',
        condition: 'Near Mint',
        quantity: 1,
        forSale: false,
        ownerId: users[3]?.id,
      },
      {
        name: 'Sol Ring',
        description: 'Add two colorless mana',
        value: 5.00,
        rarity: 'Uncommon',
        set: 'Commander',
        condition: 'Near Mint',
        quantity: 10,
        forSale: true,
        ownerId: users[4]?.id,
      },
      {
        name: 'Brainstorm',
        description: 'Draw three cards, then put two cards from your hand on top of your library',
        value: 8.00,
        rarity: 'Common',
        set: 'Ice Age',
        condition: 'Good',
        quantity: 8,
        forSale: true,
        ownerId: users[5]?.id,
      },
      {
        name: 'Tropical Island',
        description: 'Dual land - Forest Island',
        value: 450.00,
        rarity: 'Rare',
        set: 'Revised',
        condition: 'Lightly Played',
        quantity: 1,
        forSale: false,
        ownerId: users[6]?.id,
      }
    ];

    for (const cardData of sampleCards) {
      const existingCard = await this.cardRepository.findOne({
        where: { 
          name: cardData.name, 
          ownerId: cardData.ownerId 
        }
      });

      if (!existingCard) {
        const card = this.cardRepository.create(cardData);
        await this.cardRepository.save(card);
        console.log(`Created sample card: ${cardData.name}`);
      }
    }
  }

  private async createSampleMedia() {
    console.log('Creating sample media files...');

    // Get first 5 cards to attach media to (avoid overwhelming the system)
    const cards = await this.cardRepository.find({ take: 5 });
    
    if (cards.length === 0) {
      console.log('No cards found, skipping media creation');
      return;
    }

    let mediaIndex = 0;

    for (const card of cards) {
      // Check if card already has media
      const existingMedia = await this.mediaRepository.findOne({
        where: { cardId: card.id }
      });

      if (existingMedia) {
        console.log(`Card ${card.name} already has media, skipping`);
        continue; // Skip if card already has media
      }

      try {
        // Create 1-2 media items per card to avoid overwhelming
        const mediaCount = Math.floor(Math.random() * 2) + 1;
        
        for (let i = 0; i < mediaCount; i++) {
          const isVideo = Math.random() < 0.3; // 30% chance for video
          const mediaType = isVideo ? 'video' : 'image';

          try {
            console.log(`Creating sample ${mediaType} for card: ${card.name}`);

            // Generate sample media file
            const sampleFile = await SampleMediaGenerator.createSampleMediaFile(mediaType, mediaIndex);
            
            // Create mock Express.Multer.File object
            const mockFile: Express.Multer.File = {
              fieldname: 'file',
              originalname: sampleFile.originalName,
              encoding: '7bit',
              mimetype: sampleFile.mimetype,
              size: sampleFile.buffer.length,
              buffer: sampleFile.buffer,
              destination: '',
              filename: '',
              path: '',
              stream: null as any,
            };

            // Upload to bucket storage (this will create actual files)
            const uploadResult = await this.bucketStorageService.uploadFile(
              mockFile,
              isVideo ? 'videos' : 'images'
            );

            // Generate thumbnail
            let thumbnailResult: any = null;
            try {
              if (!isVideo && sampleFile.mimetype.startsWith('image/')) {
                const thumbnailOptions = this.thumbnailService.getOptimalThumbnailOptions(
                  sampleFile.buffer.length, 
                  sampleFile.mimetype
                );
                
                const thumbnailBuffer = await this.thumbnailService.generateImageThumbnail(
                  sampleFile.buffer, 
                  thumbnailOptions
                );

                thumbnailResult = await this.bucketStorageService.uploadThumbnail(
                  thumbnailBuffer,
                  uploadResult.objectKey,
                  'image/jpeg'
                );
              } else if (isVideo) {
                const thumbnailBuffer = await this.thumbnailService.generateVideoThumbnail(
                  sampleFile.buffer
                );

                thumbnailResult = await this.bucketStorageService.uploadThumbnail(
                  thumbnailBuffer,
                  uploadResult.objectKey,
                  'image/jpeg'
                );
              }
            } catch (thumbnailError) {
              console.warn(`Failed to generate thumbnail for ${card.name}:`, thumbnailError.message);
            }

            // Create media record in database
            const mediaData = {
              filename: uploadResult.objectKey.split('/').pop() || uploadResult.objectKey,
              originalName: sampleFile.originalName,
              mimetype: sampleFile.mimetype,
              type: isVideo ? MediaType.VIDEO : MediaType.IMAGE,
              size: sampleFile.buffer.length,
              url: uploadResult.url,
              bucketName: uploadResult.bucketName,
              objectKey: uploadResult.objectKey,
              thumbnail: thumbnailResult?.url,
              thumbnailObjectKey: thumbnailResult?.objectKey,
              isPrimary: i === 0, // First media is primary
              cardId: card.id
            };

            const media = this.mediaRepository.create(mediaData);
            await this.mediaRepository.save(media);
            
            console.log(`✓ Created ${mediaType} media for card: ${card.name} (${uploadResult.objectKey})`);
            
          } catch (fileError) {
            console.error(`Failed to create ${mediaType} for card ${card.name}:`, fileError.message);
          }

          mediaIndex++;
        }
      } catch (error) {
        console.error(`Failed to create media for card ${card.name}:`, error.message);
      }
    }

    console.log('Sample media creation completed');
    console.log('Check MinIO console at http://localhost:9001 to see uploaded files');
  }

  private async createSampleTrades() {
    // Get all users for diverse trade scenarios
    const users = await this.userRepository.find({
      where: [
        { email: 'trader@example.com' },
        { email: 'buyer@example.com' },
        { email: 'collector@example.com' },
        { email: 'alex.martinez@email.com' },
        { email: 'sarah.wilson@email.com' },
        { email: 'mike.johnson@email.com' },
        { email: 'emma.brown@email.com' },
        { email: 'david.garcia@email.com' },
        { email: 'lisa.taylor@email.com' },
        { email: 'james.anderson@email.com' },
        { email: 'maria.rodriguez@email.com' }
      ]
    });

    if (users.length < 3) {
      console.log('Not enough users found, skipping trade creation');
      return;
    }

    const sampleTrades = [
      {
        title: 'Trading Vintage Alpha Cards for Modern Staples',
        description: 'I have several Alpha cards including Lightning Bolt and Giant Growth. Looking to trade for competitive Modern format cards like Tarmogoyf, Snapcaster Mage, or fetch lands. Willing to negotiate value differences.',
        status: TradeStatus.PENDING,
        createdById: users[0]?.id,
        isPublic: true,
      },
      {
        title: 'Power Nine Card Trade - Serious Collectors Only',
        description: 'Looking to trade multiple high-value cards for a piece of the Power Nine. I have various Alpha/Beta cards and can provide detailed condition reports. Only interested in NM-LP condition.',
        status: TradeStatus.ACCEPTED,
        createdById: users[1]?.id,
        acceptedById: users[2]?.id,
        isPublic: true,
      },
      {
        title: 'Complete Modern Deck Trade',
        description: 'Trading my complete Burn deck for a competitive Control deck. All cards are tournament legal and well-maintained. Can include sideboard and extra cards.',
        status: TradeStatus.COMPLETED,
        createdById: users[2]?.id,
        acceptedById: users[3]?.id,
        isPublic: false,
      },
      {
        title: 'Legacy Format Cards Wanted',
        description: 'Looking for Legacy staples: Force of Will, Wasteland, dual lands. I have various Modern and Standard cards available for trade. Can provide scans and detailed condition info.',
        status: TradeStatus.PENDING,
        createdById: users[3]?.id,
        isPublic: true,
      },
      {
        title: 'Commander Deck Components Exchange',
        description: 'Building multiple Commander decks and looking to trade duplicates. I have extra planeswalkers, artifacts, and lands. Interested in tribal support cards and combo pieces.',
        status: TradeStatus.PENDING,
        createdById: users[4]?.id,
        isPublic: true,
      },
      {
        title: 'Foil Premium Cards Trade',
        description: 'Collecting foil versions of my favorite cards. Trading regular versions + value for foil upgrades. Particularly interested in foil basics and tournament staples.',
        status: TradeStatus.ACCEPTED,
        createdById: users[5]?.id,
        acceptedById: users[6]?.id,
        isPublic: true,
      },
      {
        title: 'International Trade - Europe to US',
        description: 'European collector looking to trade with US players. I have cards from European exclusive sets and promos. Looking for US tournament prize cards and store promos.',
        status: TradeStatus.PENDING,
        createdById: users[6]?.id,
        isPublic: true,
      },
      {
        title: 'Bulk Rare Trade - 50+ Cards',
        description: 'Trading collection of 50+ rare cards from various sets. Looking for fewer high-value cards in return. Perfect for players building multiple decks or starting collections.',
        status: TradeStatus.PENDING,
        createdById: users[7]?.id,
        isPublic: true,
      },
      {
        title: 'Planeswalker Collection Trade',
        description: 'Specialized in planeswalker cards - trading duplicates and looking for missing ones from my collection. Have various Jace, Chandra, and Liliana cards available.',
        status: TradeStatus.COMPLETED,
        createdById: users[8]?.id,
        acceptedById: users[9]?.id,
        isPublic: false,
      },
      {
        title: 'Standard Rotation Trade',
        description: 'Standard format is rotating soon! Trading cards that are rotating out for new format staples. Great opportunity to refresh your deck for the new meta.',
        status: TradeStatus.PENDING,
        createdById: users[9]?.id,
        isPublic: true,
      },
      {
        title: 'Artifact Deck Components Needed',
        description: 'Building an artifact-based deck and need key components: Mox artifacts, artifact creatures, and support spells. Have various creatures and spells to trade.',
        status: TradeStatus.REJECTED,
        createdById: users[10]?.id,
        isPublic: true,
      },
      {
        title: 'Reserved List Cards Trade',
        description: 'Looking to trade Reserved List cards for other Reserved List cards. These investments only go up! Interested in dual lands, Power Nine, and other RL staples.',
        status: TradeStatus.PENDING,
        createdById: users[1]?.id,
        isPublic: true,
      },
      {
        title: 'Tournament Prize Cards Exchange',
        description: 'Have various tournament prize cards and judge promos. Looking for specific prize cards from events I missed. Can provide authenticity verification.',
        status: TradeStatus.CANCELLED,
        createdById: users[5]?.id,
        isPublic: true,
      },
      {
        title: 'Sealed Product for Singles Trade',
        description: 'Trading unopened booster boxes and packs for specific single cards I need. Great deal for collectors who like opening packs vs specific cards.',
        status: TradeStatus.PENDING,
        createdById: users[8]?.id,
        isPublic: true,
      },
      {
        title: 'Local Playgroup Trade Meet',
        description: 'Organizing local trade meet for our playgroup. Multiple traders involved, looking for various cards across all formats. Casual and competitive welcome.',
        status: TradeStatus.ACCEPTED,
        createdById: users[4]?.id,
        acceptedById: users[7]?.id,
        isPublic: true,
      }
    ];

    for (const tradeData of sampleTrades) {
      const existingTrade = await this.tradeRepository.findOne({
        where: { 
          title: tradeData.title,
          createdById: tradeData.createdById 
        }
      });

      if (!existingTrade) {
        const trade = this.tradeRepository.create(tradeData);
        await this.tradeRepository.save(trade);
        console.log(`Created sample trade: ${tradeData.title}`);
      }
    }
  }

  private async createSampleOrders() {
    const buyerUser = await this.userRepository.findOne({
      where: { email: 'buyer@example.com' }
    });

    const collectorUser = await this.userRepository.findOne({
      where: { email: 'collector@example.com' }
    });

    if (!buyerUser || !collectorUser) {
      console.log('Required users not found, skipping order creation');
      return;
    }

    const sampleOrders = [
      {
        orderNumber: `ORD-${Date.now()}-001`,
        status: OrderStatus.DELIVERED,
        paymentStatus: PaymentStatus.PAID,
        totalAmount: 45.50,
        shippingCost: 2.30,
        taxAmount: 3.20,
        userId: buyerUser.id,
        shippingAddress: '123 Main St, Anytown, AN 12345',
        billingAddress: '123 Main St, Anytown, AN 12345',
      },
      {
        orderNumber: `ORD-${Date.now()}-002`,
        status: OrderStatus.PROCESSING,
        paymentStatus: PaymentStatus.PAID,
        totalAmount: 160.75,
        shippingCost: 3.25,
        taxAmount: 7.50,
        userId: collectorUser.id,
        shippingAddress: '456 Oak Ave, Other City, OC 67890',
        billingAddress: '456 Oak Ave, Other City, OC 67890',
      },
      {
        orderNumber: `ORD-${Date.now()}-003`,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        totalAmount: 8025.00,
        shippingCost: 5.00,
        taxAmount: 20.00,
        userId: buyerUser.id,
        shippingAddress: '123 Main St, Anytown, AN 12345',
        billingAddress: '123 Main St, Anytown, AN 12345',
      }
    ];

    for (const orderData of sampleOrders) {
      const existingOrder = await this.orderRepository.findOne({
        where: { orderNumber: orderData.orderNumber }
      });

      if (!existingOrder) {
        const order = this.orderRepository.create(orderData);
        await this.orderRepository.save(order);
        console.log(`Created sample order: ${orderData.orderNumber}`);
      }
    }
  }

  private async createSampleCarts() {
    const buyerUser = await this.userRepository.findOne({
      where: { email: 'buyer@example.com' }
    });

    const collectorUser = await this.userRepository.findOne({
      where: { email: 'collector@example.com' }
    });

    if (!buyerUser || !collectorUser) {
      console.log('Required users not found, skipping cart creation');
      return;
    }

    // Create carts for users
    const sampleCarts = [
      {
        userId: buyerUser.id,
      },
      {
        userId: collectorUser.id,
      }
    ];

    for (const cartData of sampleCarts) {
      const existingCart = await this.cartRepository.findOne({
        where: { userId: cartData.userId }
      });

      if (!existingCart) {
        const cart = this.cartRepository.create(cartData);
        await this.cartRepository.save(cart);
        console.log(`Created sample cart for user ID: ${cartData.userId}`);

        // Add some items to the cart
        await this.createSampleCartItems(cart.id, cartData.userId);
      }
    }
  }

  private async createSampleCartItems(cartId: number, userId: number) {
    // Get some cards that are for sale from other users
    const availableCards = await this.cardRepository.find({
      where: { 
        forSale: true,
        // Don't add user's own cards to their cart
        ownerId: userId === (await this.userRepository.findOne({ where: { email: 'buyer@example.com' } }))?.id 
          ? (await this.userRepository.findOne({ where: { email: 'seller@example.com' } }))?.id
          : (await this.userRepository.findOne({ where: { email: 'trader@example.com' } }))?.id
      },
      take: 3
    });

    for (const card of availableCards) {
      const existingCartItem = await this.cartItemRepository.findOne({
        where: { 
          cartId,
          cardId: card.id 
        }
      });

      if (!existingCartItem && card.quantity > 0) {
        const cartItemQuantity = Math.min(2, card.quantity);
        const cartItem = this.cartItemRepository.create({
          cartId,
          cardId: card.id,
          quantity: cartItemQuantity,
          pricePerItem: card.value,
          totalPrice: card.value * cartItemQuantity
        });
        await this.cartItemRepository.save(cartItem);
        console.log(`Added card ${card.name} to cart`);
      }
    }
  }
}
