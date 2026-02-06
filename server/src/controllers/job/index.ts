import { Request, Response } from "express";

import { JobModule } from "modules";

export const getJobById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const queryOptions = {};
    // const response = await JobModule.getJobList(queryOptions);
    const id = req.params.id;
    const response = await JobModule.getJobById(id, queryOptions);

    return res.status(response.status).send(response);
};

export const getJobList = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, sort, filter, type, currentDate } = req.query;

    const queryOptions = {
        params,
        sort,
        filter,
        type,
        currentDate
    };
    const response = await JobModule.getJobList(queryOptions);
    return res.status(response.status).send(response);
};

export const createJob = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const user = req.user;
    const response = await JobModule.createJob(data, user);
    return res.status(response.status).send(response);
};

export const updateJobById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const user = req.user;
    const response = await JobModule.updateJobById(id, data, user);
    return res.status(response.status).send(response);
};

export const deleteJobById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const user = req.user;
    const response = await JobModule.deleteJobById(id, user);
    return res.status(response.status).send(response);
};
