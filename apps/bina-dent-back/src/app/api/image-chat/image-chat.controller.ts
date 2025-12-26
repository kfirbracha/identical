import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '../orders/file.interceptor';
import { AddImageMessageDto } from './dto/add-image-message.dto';
import { CreateImageChatDto } from './dto/create-image-chat.dto';
import { ImageChatService } from './image-chat.service';

@Controller('image-chat')
export class ImageChatController {
  constructor(private readonly imageChatService: ImageChatService) {}

  @Post('create')
  async createImageChat(@Body() createImageChatDto: CreateImageChatDto) {
    return await this.imageChatService.createImageChat(createImageChatDto);
  }

  @Post('add-message')
  async addImageMessage(@Body() addImageMessageDto: AddImageMessageDto) {
    return await this.imageChatService.addImageMessage(addImageMessageDto);
  }

  @Post('chats')
  async getImageChats(@Body() data: { userId?: string }) {
    return await this.imageChatService.getImageChats(data.userId);
  }

  @Get(':id')
  async getImageChat(@Param('id') id: string) {
    return await this.imageChatService.getImageChat(id);
  }

  @Post('mark-read')
  async markMessagesAsRead(@Body() data: { chatId: string; userId: string }) {
    return await this.imageChatService.markMessagesAsRead(
      data.chatId,
      data.userId
    );
  }

  @Post('upload-images')
  @UseInterceptors(
    new FileInterceptor('files', 20, {
      limits: {
        fileSize: 1024 * 1024 * 10, // 10MB per file
      },
    })
  )
  async uploadImages(@Body() data: any) {
    // This will be handled by the existing upload file endpoint
    // We'll need to modify it to handle multiple files
    return { message: 'Images uploaded successfully' };
  }
}
