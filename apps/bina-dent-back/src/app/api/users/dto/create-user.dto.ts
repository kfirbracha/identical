export class CreateUserDto {
  name: string;
  email: string;
  password: string;
  role: string;
  balance: number;
  phoneNumber: string;
  isActive?: boolean;
}
