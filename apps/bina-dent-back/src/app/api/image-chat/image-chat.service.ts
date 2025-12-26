import { Notification } from '@bina-dent-workspace';
import { Injectable, Logger } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { AddImageMessageDto } from './dto/add-image-message.dto';
import { CreateImageChatDto } from './dto/create-image-chat.dto';

@Injectable()
export class ImageChatService {
  private readonly logger = new Logger(ImageChatService.name);

  constructor(
    private readonly firestoreService: FirestoreService,
    private readonly mailerService: MailerService
  ) {}

  async createImageChat(createImageChatDto: CreateImageChatDto) {
    try {
      const chatId = await this.firestoreService.createImageChat(
        createImageChatDto
      );

      // Send email notification to admin
      await this.sendImageChatNotification(createImageChatDto, chatId);

      return { chatId, success: true };
    } catch (error) {
      this.logger.error('Error creating image chat:', error);
      throw error;
    }
  }

  async addImageMessage(addImageMessageDto: AddImageMessageDto) {
    try {
      await this.firestoreService.addImageMessage(addImageMessageDto);

      // Handle Notifications
      const chat = await this.firestoreService.getImageChat(
        addImageMessageDto.chatId
      );

      if (!chat) {
        throw new Error('Chat not found');
      }

      const chatOwnerId = chat.userId;
      const adminId = 'NhdhtbQGxyIoU2hny4uB';

      let targetUserId: string;
      let targetUrl: string;

      if (addImageMessageDto.senderRole === 'user') {
        // User sent message -> Notify Admin
        targetUserId = adminId;
        targetUrl = '/dashboard/image-chat-admin';
        await this.sendNewMessageNotification(addImageMessageDto);
      } else {
        // Admin sent message -> Notify User
        targetUserId = chatOwnerId;
        targetUrl = '/dashboard/image-chat-client';
      }

      // Add Notification to Collection (handles User count update)
      await this.firestoreService.addNotificationToChat({
        userId: targetUserId,
        notification: {
          title: 'הודעה חדשה בצ׳אט תמונות',
          chatId: addImageMessageDto.chatId,
        } as Notification,
      });

      // Send Push Notification
      await this.firestoreService.sendPushToUser(targetUserId, {
        title: 'הודעה חדשה בצ׳אט תמונות',
        body: `התקבלה הודעה חדשה מ${addImageMessageDto.senderName}`,
        data: {
          url: targetUrl,
          chatId: addImageMessageDto.chatId,
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error('Error adding image message:', error);
      throw error;
    }
  }

  async markMessagesAsRead(chatId: string, userId: string) {
    try {
      return await this.firestoreService.markImageChatMessagesAsRead(
        chatId,
        userId
      );
    } catch (error) {
      this.logger.error('Error marking messages as read:', error);
      throw error;
    }
  }

  async getImageChats(userId?: string) {
    try {
      return await this.firestoreService.getImageChats(userId);
    } catch (error) {
      this.logger.error('Error fetching image chats:', error);
      throw error;
    }
  }

  async getImageChat(chatId: string) {
    try {
      return await this.firestoreService.getImageChat(chatId);
    } catch (error) {
      this.logger.error('Error fetching image chat:', error);
      throw error;
    }
  }

  private async sendImageChatNotification(
    createImageChatDto: CreateImageChatDto,
    chatId: string
  ) {
    const emailContent = `
      <h3>New Image Chat Created</h3>
      <p><strong>From:</strong> ${createImageChatDto.userName} (${
      createImageChatDto.userEmail
    })</p>
      <p><strong>Images:</strong> ${
        createImageChatDto.images.length
      } images uploaded</p>
      <p><strong>Chat ID:</strong> ${chatId}</p>
      <p><strong>Date:</strong> ${new Date(
        createImageChatDto.creationDate
      ).toLocaleString()}</p>
      <br>
      <p>Please check the admin dashboard to view the images and respond.</p>
    `;

    await this.mailerService.sendMail(
      'identicallabo@gmail.com',
      `New Image Chat - ${createImageChatDto.userName}`,
      emailContent
    );
  }

  private async sendNewMessageNotification(
    addImageMessageDto: AddImageMessageDto
  ) {
    const emailContent = `
      <h3>New Message in Image Chat</h3>
      <p><strong>From:</strong> ${addImageMessageDto.senderName}</p>
      <p><strong>Images:</strong> ${
        addImageMessageDto.images.length
      } new images</p>
      <p><strong>Chat ID:</strong> ${addImageMessageDto.chatId}</p>
      <p><strong>Date:</strong> ${new Date(
        addImageMessageDto.creationDate
      ).toLocaleString()}</p>
      <br>
      <p>Please check the admin dashboard to view the new images and respond.</p>
    `;

    await this.mailerService.sendMail(
      'identicallabo@gmail.com',
      `New Message in Image Chat - ${addImageMessageDto.senderName}`,
      emailContent
    );
  }
}
