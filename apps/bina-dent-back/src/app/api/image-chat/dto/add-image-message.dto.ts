export class AddImageMessageDto {
  chatId: string;
  images: string[];
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'admin';
  creationDate: number;
}
