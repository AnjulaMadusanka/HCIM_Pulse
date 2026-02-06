import { Request, Response } from "express";

import { HolidayModule } from "modules";

export const getHolidayById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const queryOptions = {};
    // const response = await HolidayModule.getHolidays(queryOptions);
    const id = req.params.id;
    const response = await HolidayModule.getHolidayById(id, queryOptions);

    return res.status(response.status).send(response);
};

export const getHolidays = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, sort, filter, type, year } = req.query;

    const queryOptions = {
        params,
        sort,
        filter,
        type,
        year
    };
    const response = await HolidayModule.getHolidayList(queryOptions);
    return res.status(response.status).send(response);
};

export const createHoliday = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await HolidayModule.createHoliday(data);
    return res.status(response.status).send(response);
};

export const updateHolidayById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const data = req.body;
    const response = await HolidayModule.updateHolidayById(id, data);
    return res.status(response.status).send(response);
};

export const deleteHolidayById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const response = await HolidayModule.deleteHolidayById(id);
    return res.status(response.status).send(response);
};
