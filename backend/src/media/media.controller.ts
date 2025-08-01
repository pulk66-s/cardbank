import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
  ParseIntPipe,
  UseGuards,
  HttpStatus,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { MediaService } from './media.service';
import { UpdateMediaDto, MediaResponseDto, UploadResponseDto } from './dto/media.dto';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload/:cardId')
  @UseInterceptors(FileInterceptor('file'))
  async uploadMedia(
    @Param('cardId', ParseIntPipe) cardId: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ 
            fileType: /(jpg|jpeg|png|gif|webp|mp4|webm|ogg)$/i 
          }),
        ],
      }),
    ) file: Express.Multer.File,
  ): Promise<UploadResponseDto> {
    try {
      const media = await this.mediaService.uploadMedia(file, cardId);
      return {
        success: true,
        media,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('card/:cardId')
  async getMediaByCard(
    @Param('cardId', ParseIntPipe) cardId: number,
  ): Promise<MediaResponseDto[]> {
    return this.mediaService.getMediaByCard(cardId);
  }

  @Get(':id')
  async getMediaById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MediaResponseDto> {
    return this.mediaService.getMediaById(id);
  }

  @Put(':id')
  async updateMedia(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMediaDto: UpdateMediaDto,
  ): Promise<MediaResponseDto> {
    return this.mediaService.updateMedia(id, updateMediaDto);
  }

  @Delete(':id')
  async deleteMedia(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.mediaService.deleteMedia(id);
  }
}
