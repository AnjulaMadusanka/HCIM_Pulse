import { Request, Response } from "express";

import { CompanyModule } from "modules";

export const getConfigurations = async (
    _req: Request,
    res: Response
): Promise<Response> => {
    const response = await CompanyModule.getConfigurations();

    return res.status(response.status).send(response);
};


export const upsertConfigurations = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await CompanyModule.upsertConfigurations(data);
    return res.status(response.status).send(response);
};

export const getHolidayAPICountryList = async (
    _req: Request,
    res: Response,
):Promise<Response> => {
   const response =  await CompanyModule.getHolidayAPICountryList();
   return res.status(response.status).send(response);
};

