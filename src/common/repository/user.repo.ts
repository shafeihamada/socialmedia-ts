import { userModel } from "../../database";
import type { IUser } from "../interface";
import { BaseRepository } from "./base.repo";

export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(userModel);
  }
}