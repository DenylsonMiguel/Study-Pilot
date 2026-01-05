import { Result } from "../../core/result.js";
import type { User } from "../../models/users.js";
import { UserModel } from "../../models/users.js";
import bcrypt from "bcryptjs";

const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8J8q8E8e8E8e8E8e8E8e8E8e8";


export class UsersService {
  async getMe(name: string): Promise<Result<{ name: string, email: string, id: string }>> {
    try {
      if (!name) return Result.fail("Missing or Invalid name", 400, "BAD_REQUEST");
      const user = await UserModel.findOne({ name }).select("name email id");
      if (!user) return Result.fail("User not found", 404, "NOT_FOUND");
      return Result.ok({ name: user.name, email: user.email, id: (user._id as unknown as string) }, 200);
    } catch (err) {
      console.error("Error on get me user: " + err);
      return Result.fail("Internal server error", 500, "SERVER_ERROR");
    }
  }
  
  async updateName(name: string, newName: string): Promise<Result<{ user: { name: string, id: string } }>> {
    try {
      const eName = await UserModel.findOne({ name: newName });
      if (eName) return Result.fail("Invalid name", 409, "CONFLICT");
      
      const user = await UserModel.findOneAndUpdate({ name }, { name: newName }, { new: true }).select("name _id");
      
      return Result.ok({ user: { name: user!.name, id: (user!._id as unknown as string) } }, 200);
    } catch (err) {
      console.error("Error on get me user: " + err);
      return Result.fail("Internal server error", 500, "SERVER_ERROR");
    }
  }
  
  async updatePassword(newPassword: string, name: string): Promise<Result<{ user: { name: string, id: string } }>> {
    try {
      const user = await UserModel.findOne({ name });
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      if (await bcrypt.compare(newPassword, user!.password)) return Result.fail("Choose a different password", 409, "CONFLICT");
      
      user!.password = hashedPassword;
      user!.tokenVersion++;
      await user!.save();
      
      return Result.ok({ user: { name, id: user!._id as unknown as string } }, 200);
    } catch (err) {
      console.error("Error on get me user: " + err);
      return Result.fail("Internal server error", 500, "SERVER_ERROR");
    }
  }
}