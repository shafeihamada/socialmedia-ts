import mongoose, { type HydratedDocument } from "mongoose";
import {
  decryption,
  encryption,
  GenderEnum,
  HashEnum,
  myHash,
  ProviderEnum,
  RoleEnum,
} from "../../common";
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
    deletedAt: Date,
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

userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await myHash({
      plainText: this.password,
      lib: HashEnum.argon2,
    });
  }

  if (this.isModified("phone") && this.phone) {
    this.phone = encryption(this.phone);
  }
});

userSchema.pre("deleteOne", function () {
  const query = this.getQuery();
  this.setQuery({
    ...query,
    deletedAt: { $exists: true, $ne: null },
  });
});

userSchema.pre("updateOne", function () {
  const query = this.getQuery();
  const update = this.getUpdate() as Record<string, any> | null;

  if (update?.$unset?.deletedAt !== undefined || query.deletedAt === null) {
    this.setQuery({
      ...query,
      deletedAt: { $exists: true, $ne: null },
    });
  } else {
    this.setQuery({
      ...query,
      $or: [{ deletedAt: { $exists: false } }, { deletedAt: null }],
    });
  }
});

userSchema.pre(["find", "findOne", "findOneAndUpdate"], function () {
  const query = this.getQuery();
  if (query.paranoid === false) {
    delete query.paranoid;
    this.setQuery(query);
  } else {
    this.setQuery({
      ...query,
      $or: [{ deletedAt: { $exists: false } }, { deletedAt: null }],
    });
  }
});

userSchema.post(["find", "findOne", "findOneAndUpdate"], function (docs) {
  if (!docs) return;

  if (Array.isArray(docs)) {
    docs.forEach((doc) => {
      if (doc?.phone && doc.phone.includes("::")) {
        doc.phone = decryption(doc.phone);
      }
    });
  } else if (docs?.phone && docs.phone.includes("::")) {
    docs.phone = decryption(docs.phone);
  }
});

export type HUser = HydratedDocument<IUser>;
export const userModel = mongoose.model<IUser>("User", userSchema);
