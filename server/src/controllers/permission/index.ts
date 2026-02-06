import { Request, Response } from "express";

import { PermissionModule } from "modules";

export const modifyPermissions = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const permissionData = req.body;
    const response = await PermissionModule.modifyPermissions(permissionData);
    return res.status(response.status).send(response);
};

export const readPermissions = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.roleId;
    const response = await PermissionModule.readPermissions(id);
    return res.status(response.status).send(response);
};

export const getRoleHasPermissions = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req?.params?.roleId;
    const response = await PermissionModule.getRoleHasPermissions(id);
    return res.status(response.status).send(response);
};

export const getPermissions = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const sessionUser = req?.user;
    const response = await PermissionModule.getPermissions(sessionUser);
    return res.status(response.status).send(response);
};

export const updateRoleHasPermission = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const permissionData = req.body;
    const response = await PermissionModule.updateRoleHasPermission(
        permissionData
    );
    return res.status(response.status).send(response);
};

export const createRoleHasPermission = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const permissionData = req.body;
    const response = await PermissionModule.createRoleHasPermission(
        permissionData
    );
    return res.status(response.status).send(response);
};
