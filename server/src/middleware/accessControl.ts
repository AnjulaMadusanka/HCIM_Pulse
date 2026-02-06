import { Request, Response } from "express";
import { redis } from "../util/Redis";
import { SessionUser } from "modules/auth/auth.dto";
import { PermissionData } from "modules/permission/permission.dto";

interface MiddlewareRequest extends Request {
    user: SessionUser;
}


export const grantAccess = (grantedPermission: string | Array<string>): any => {
    return async (
        req: MiddlewareRequest,
        res: Response,
        next: Function
    ): Promise<any> => {
        const { role } = req.user;

        const existingPermissions = await redis.get(role.id);
        // const existingUserSession = await redis.get(id);

        const existingPermissionList: Array<PermissionData> = existingPermissions
            ? JSON.parse(existingPermissions)
            : [];

        // const existingUserSessionData = existingUserSession
        //     ? JSON.parse(existingUserSession)
        //     : {};

        const permissionsByRole = [
            ...existingPermissionList.map((permission: PermissionData) => {
                const { name, isAllowed } = permission;
                return { name, isAllowed };
            }),
        ];

        if (
            grantedPermission.constructor === Array &&
            !grantedPermission.every((permission) =>
                permissionsByRole.some(
                    (v) => v.name === permission && v.isAllowed
                )
            )
        ) {
            return res
                .status(403)
                .json({ status: false, message: "Access Denied" });
        }

        req.user.permissionData = existingPermissionList;

        next();
    };
};
