
import mongoose, { type HydratedDocument } from "mongoose";

import { GenderEnum, ProviderEnum, RoleEnum } from "../../common";
import type { IUser } from "../../common/interface";

const userSchema = new mongoose.Schema<IUser>(
  {
    firstName: {
      type: String,
      maxlength: 50,
      minlength: 2,
      required: true,
    },
    lastName: {
      type: String,
      maxlength: 50,
      minlength: 2,
      required: true,
    },
    email: {
      type: String,
      maxlength: 50,
      minlength: 2,
      required: true,
      unique: true,
    },
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      default: GenderEnum.male,
    },
    password: {
      type: String,
      required: function (this: IUser): boolean {
        return this.provider === ProviderEnum.system;
      },
    },
    phone: {
      type: String,
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.user,
    },
    provider: {
      type: String,
      enum: Object.values(ProviderEnum),
      default: ProviderEnum.system,
    },
    profilePicture: String,
    coverPictures: [String],
    confirmEmail: Date,
    changeCredentialsTime: Date,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
    autoIndex: true,
  }
);

userSchema
  .virtual("userName")
  .set(function (this: IUser, value: string) {
    const [firstName, lastName] = value.split(" ");
    this.firstName = firstName ?? "";
    this.lastName = lastName ?? "";
  })
  .get(function (this: IUser) {
    return `${this.firstName} ${this.lastName}`;
  });

export type HUser = HydratedDocument<IUser>;
export const userModel = mongoose.model<IUser>("User", userSchema);
