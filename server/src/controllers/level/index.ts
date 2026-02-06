import { Request, Response } from "express";
import { LevelModule } from "modules"

export const createLevel = async (
    req: Request,
    res: Response
): Promise<Response>  => {
    const levelName = req.body.levelName as string;
    const shortName = req.body.shortName as string;
    const loggedUser = req.user ? req.user : {}
    const levelData = 
        {
            levelName,
            shortName,
        };
    const response = await LevelModule.createLevel(levelData, loggedUser);
    return res.status(response.status).send(response);
};

export const updateLevel = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, body, user: loggedUser } = req;
    const requestData = {
        levelId: params.levelId,
        ...body,
    }
    const response = await LevelModule.updateLevelById(requestData, loggedUser);
    return res.status(response.status).send(response);
};

export const deleteLevelById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, user: loggedUser } = req;
    const levelId: string = params.levelId;
    const response = await LevelModule.deleteLevelById(levelId, loggedUser);

    return res.status(response.status).send(response);
};

export const getAllLevels = async (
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
    }
    const loggedUser = req.user ? req.user : null;
    const response = await LevelModule.getAllLevels(loggedUser, queryOptions);

    return res.status(response.status).send(response);
};