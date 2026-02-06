import { Request, Response } from "express";
import { EmployeeTypeModule } from "modules";


export const getAllEmployeTypes =  async(
    req: Request,
    res: Response
):Promise<Response> => {
    const loggedUser: any = req?.user;
    const response =  await EmployeeTypeModule.getAllEmployeTypes(loggedUser);
    return res.status(response.status).send(response);
}