import { Request, Response } from "express";

import { LeaveModule } from "modules";

export const getLeaves = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, sort, pagination }: any = req.query;

    const queryParams: any = params ? JSON.parse(params) : null;
    const _sort: any = sort ? JSON.parse(sort) : null;
    // const filter: any = queryOptions?.filter
    //     ? JSON.parse(queryOptions?.filter)
    //     : null;

    const _queryOptions = {
        from: queryParams?.from,
        to: queryParams?.to,
        resourceIds: queryParams?.resourceIds,
        currentDate: queryParams?.currentDate,
    };

    const currentPage = queryParams?.current - 1;
    const _limit = queryParams?.pageSize;
    const _offset =
        queryParams?.current !== 1 ? queryParams?.pageSize * currentPage : 0;

    const _pagination = pagination === "true" ? true : false;

    const response = await LeaveModule.getLeaveList(
        _queryOptions,
        _sort,
        _limit,
        _offset,
        _pagination
    );

    return res.status(response.status).send(response);
};

export const createLeave = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const loggedUser = req.user;
    const response = await LeaveModule.createLeave(data, loggedUser);
    return res.status(response.status).send(response);
};

export const updateLeaveById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const loggedUser = req.user;
    const response = await LeaveModule.updateLeaveById(id, data, loggedUser);
    return res.status(response.status).send(response);
};

export const deleteLeaveById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const response = await LeaveModule.deleteLeaveById(id);
    return res.status(response.status).send(response);
};
