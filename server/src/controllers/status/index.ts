import { Request, Response } from "express";

import { StatusModule } from "modules";

export const getStatusById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const queryOptions = {};
    // const response = await StatusModule.getStatusList(queryOptions);
    const id = req.params.id;
    const response = await StatusModule.getStatusById(id, queryOptions);

    return res.status(response.status).send(response);
};

export const getStatusList = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const {
        params,
        sort,
        filter,
        type,
    } = req.query;

    const queryOptions = {
        params,
        sort,
        filter,
        type,
    };
    const response = await StatusModule.getStatusList(queryOptions);
    return res.status(response.status).send(response);
};

export const createStatus = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await StatusModule.createStatus(data);
    return res.status(response.status).send(response);
};

export const updateStatusById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const response = await StatusModule.updateStatusById(id, data);
    return res.status(response.status).send(response);
};

export const deleteStatusById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const loggedUser =  req.user ? req.user : {};
    const response = await StatusModule.deleteStatusById(id, loggedUser);
    return res.status(response.status).send(response);
};

