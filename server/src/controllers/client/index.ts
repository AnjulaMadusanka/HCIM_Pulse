import { Request, Response } from "express";
import { ClientModule } from "modules";

export const createClient = async (
    req: Request,
    res: Response,
): Promise<Response>  => {
    const loggedUser = req.user ? req.user : {};
    const requestData = req.body ? req.body : null;
    const response = await ClientModule.createClient(requestData, loggedUser);

    return res.status(response.status).send(response);
};

export const getAllClients = async (
    req: Request,
    res: Response,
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

    const response = await ClientModule.getAllClients(loggedUser, queryOption);
    return res.status(response.status).send(response);
};

export const deleteClientById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, user: loggedUser } = req;
    const clientId: string = params.clientId;
    const response = await ClientModule.deleteClientById(clientId, loggedUser);
    return res.status(response.status).send(response);
};

export const updateClientById = async(
    req: Request,
    res: Response,
): Promise<Response>  => {
    const { params, body, user: loggedUser } = req;
    const requestData = {
        clientId: params.clientId,
        ...body
    };
    const response = await ClientModule.updateClientById(requestData, loggedUser);

    return res.status(response.status).send(response);
}