import { Request, Response } from "express";

import { RoleModule } from "modules";

export const getRoles = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const queryOptions = {};
    // const response = await RoleModule.getRoles(queryOptions);
    const response = await RoleModule.getRoleList(queryOptions, req.user);

    return res.status(response.status).send(response);
};

export const getRoleList = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const queryOptions = {};
    const response = await RoleModule.getRoleList(queryOptions, req.user);
    return res.status(response.status).send(response);
};

export const createRoles = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await RoleModule.createRoles(data);
    return res.status(response.status).send(response);
};

export const upadateRoles = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const response = await RoleModule.updateRoles(id, data);
    return res.status(response.status).send(response);
};
