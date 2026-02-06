/**
 * gloablly change reuest attributes type
 * created by - Anjula Madusanka
 */
import { SessionUser } from "../../modules/auth/auth.dto";

declare module "express-serve-static-core" {
    interface User {}
    interface Request {
        user: SessionUser;
    }
}
