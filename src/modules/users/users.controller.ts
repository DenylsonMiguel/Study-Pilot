import type { Request, Response } from "express";
import { UsersService } from "./users.service.js";
import { Result } from "../../core/result.js";
import { respond } from "../../utils/respond.js";
import type { User } from "../../models/users.js"
import { verifyEmail } from "../../utils/verifyEmail.js";
import { UserRole } from "../auth/auth.roles.js";

class UsersController {
  private service = new UsersService();
  
  getMe = async (req: Request, res: Response) => {
    if (!req.user) return respond<User>(Result.fail("You dont have permission", 403, "FORBBIDEN"), res);
    const result = await this.service.getMe(req.user.name);
    respond<{ name: string, email: string, id: string }>(result, res);
  }
  
  updateName = async (req: Request, res: Response) => {
    if (!req.body) return respond(Result.fail("Invalid or Missing body", 400, "BAD_REQUEST"), res);
    
    if (!req.user) return respond(Result.fail("You dont have permission", 403, "FORBBIDEN"), res);
    
    if (typeof req.body.name !== "string") return respond(Result.fail("Missing or Invalid name", 400, "BAD_REQUEST"), res);
    
    if (req.body.name === req.user.name) return respond(Result.fail("Invalid name", 409, "CONFLICT"), res);
    
    const result = await this.service.updateName(req.user.name, req.body.name);
    
    return respond<{ user: { name: string, id: string } }>(result, res);
  }
  
  updatePassword = async (req: Request, res: Response) => {
    if (!req.body) return respond(Result.fail("Invalid or Missing body", 400, "BAD_REQUEST"), res);
    
    if (!req.user) return respond(Result.fail("You dont have permission", 403, "FORBBIDEN"), res);
    
    if (typeof req.body.password !== "string") return respond(Result.fail("Missing or Invalid password", 400, "BAD_REQUEST"), res);
    
    const result = await this.service.updatePassword(req.body.password, req.user.name);
    
    return respond<{ user: { name: string, id: string } }>(result, res);
  }
}

export default function usersController() { 
  return new UsersController();
}
