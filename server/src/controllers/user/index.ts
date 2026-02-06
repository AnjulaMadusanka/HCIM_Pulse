import { Request, Response } from "express";

import { UserModule } from "modules";

export const createUser = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const user = req.body;
    const session = req.user;
    const response = await UserModule.createUser(user, session);

    return res.status(response.status).send(response);
};

export const updateUserById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const user = req.body;
    const id = req.params.id;
    const session = req.user;

    const response = await UserModule.updateUserById(id, user, session);
    return res.status(response.status).send(response);
};

export const getUserById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const session = req.user;
    const response = await UserModule.getUserById(id, session);
    return res.status(response.status).send(response);
};

export const getUsers = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { id } = req.params;
    const session = req.user;

    const {
        params,
        sort,
        filter,
        type,
        roleId,
        roleName,
    } = req.query;

    const queryOptions = {
        params,
        sort,
        filter,
        type,
        roleName,
        roleId,
        id,
    };

    const response = await UserModule.getUsers(queryOptions, session);
    return res.status(response.status).send(response);
};

export const changePassword = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const passwordData = req.body;
    const id = req.params.id;
    const session = req.user;

    const response = await UserModule.changePassword(id, passwordData, session);
    return res.status(response.status).send(response);
};

export const changeInitialPassword = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const passwordData = req.body;
    const id = req.params.id;
    const session = req.user;

    const response = await UserModule.changeInitialPassword(
        id,
        passwordData,
        session
    );
    return res.status(response.status).send(response);
};

//view user profile
export const getUserProfile = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const session: any = req.user;
    const userId = session.id;

    const response = await UserModule.getUserProfileById(userId);
    return res.status(response.status).send(response);
};

export const updateUserProfile = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const session = req.user;
    const response = await UserModule.updateUserProfile(data, session);
    return res.status(response.status).send(response);
};

export const getUsersByRole = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { roleId } = req.query;
    const response = await UserModule.getUsersByRole(roleId as string);
    return res.status(response.status).send(response);
};

export const getUserProfileImage = async (
    request: Request,
    response: Response
): Promise<Response> => {
    const session: any = request.user;
    const userId = session.id;

    const res = await UserModule.getUserProfileImageById(userId, session);
    return response.status(res.status).send(res);
};

export const updateUserProfileImage = async (
    request: Request,
    response: Response
): Promise<Response> => {
    const session: any = request.user;
    const userId = session.id;
    const file = request.file;

    const res = await UserModule.updateUserProfileImageById(
        userId,
        file,
        session
    );
    return response.status(res.status).send(res);
};

export const checkUserEmail = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { email } = req.params;
    const response = await UserModule.checkUserEmail(email);
    return res.status(response.status).send(response);
};

export const deleteUserById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const id = req.params.id;
    const session = req.user;

    const response = await UserModule.deleteUserById(id, session);
    return res.status(response.status).send(response);
};
