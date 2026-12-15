import { GenderEnum, ProviderEnum, RoleEnum } from "../enums";

export interface IUser {
  firstName: string;
  lastName: string;
  userName?: string;
  email: string;
  gender: GenderEnum;
  password: string;
  phone: string;
  role: RoleEnum;
  provider: ProviderEnum;
  image?: string;
  profilePicture?: string;
  coverPictures?: string[];
  confirmEmail?: Date | string;
  changeCredentialsAt?: Date | string;
  changeCredentialsTime?: Date | string;
}