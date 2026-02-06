import { Request, Response } from "express";
import { SkillModule } from "modules";

export const createSkill = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const data = req.body ? req.body : null;
    const response = await SkillModule.createSkill(data, loggedUser);
    return res.status(response.status).send(response);
};

export const getAllSkill = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const {
        params,
        sort,
        filter,
        type
    } = req.query;

    const queryOption = {
        params,
        sort,
        filter,
        type
    };
    const response = await SkillModule.getAllSkills(loggedUser, queryOption);
    return res.status(response.status).send(response);
};

export const deleteSkillById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, user: loggedUser } = req;
    const skillId:string = params.skillId;
    const response = await SkillModule.deleteSkillById(skillId, loggedUser);
    return res.status(response.status).send(response);
};

export const updateSkillById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, body, user: loggedUser } = req;
    const requestData = {
        skillId: params.skillId,
        ...body,
    };
    const response = await SkillModule.updateSkillById(requestData, loggedUser);

    return res.status(response.status).send(response);
}