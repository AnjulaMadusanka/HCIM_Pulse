import { Request, Response } from "express";
import { DivisionModule } from "modules";
import  { isEmpty } from "lodash";

export const deleteDivision = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const id = req.params.id;
    const response = await DivisionModule.deleteDivision(id);
    return res.status(response.status).send(response);
}

export const updateDivision = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const id = req.params.id;
    const data = req.body;
    const response = await DivisionModule.updateDivision(id, data);
    return res.status(response.status).send(response);
}

export const createDivision = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const data = req.body;
    const response = await DivisionModule.createDivision(data);
    return res.status(response.status).send(response);
}


export const getDivisionList = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const sort = req.query.sort ? req.query.sort.toString() : "";
    const queryOptions = {
        pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string): 0,
        current: req.query.current ? parseInt(req.query.current as string) : 1,
        keywords: req.query.keywords,
        sort: !isEmpty(sort) ? JSON.parse(sort) : {}
    };

    const response = await DivisionModule.getDivisionList(queryOptions);

    return res.status(response.status).send(response);
}
