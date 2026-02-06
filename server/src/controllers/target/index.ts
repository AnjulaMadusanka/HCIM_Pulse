import { Request, Response } from "express";

import { TargetModule } from "modules";

export const getTargets = async (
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
    const response = await TargetModule.getTargetList(queryOptions);
    return res.status(response.status).send(response);
};

export const createTarget = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await TargetModule.createTarget(data);
    return res.status(response.status).send(response);
};

export const updateTargetById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const response = await TargetModule.updateTargetById(id, data);
    return res.status(response.status).send(response);
};

export const deleteTargetById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const response = await TargetModule.deleteTargetById(id);
    return res.status(response.status).send(response);
};

