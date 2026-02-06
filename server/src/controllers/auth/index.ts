import accessEnv from "config/accessEnv";
import { Request, Response } from "express";

import { AuthModule } from "modules";
// import { btoa } from "util/Core";

const refreshTokenExpThreshold = parseInt(
    accessEnv("REFRESH_TOKEN_EXPIRATION_THRESHOLD") || 86400
);
// const tokenExpThreshold = parseInt(
//     accessEnv("TOKEN_EXPIRATION_THRESHOLD") || 10800
// );

export const login = async (req: Request, res: Response): Promise<Response> => {
    const data = req.body;
    const response = await AuthModule.login(data);
    if (response.status === 200 && response.data) {
        const resData: any = response.data;
        res.cookie("jwt", resData.token, {
            httpOnly: true,
            secure: accessEnv("NODE_ENV") === "production",
            maxAge: refreshTokenExpThreshold * 1000,
        });

        res.cookie("refreshToken", resData.refreshToken, {
            httpOnly: true,
            secure: accessEnv("NODE_ENV") === "production",
            maxAge: refreshTokenExpThreshold * 1000,
        });
        // res.cookie("payload", btoa(JSON.stringify(resData.user)), {
        //     httpOnly: false,
        //     secure: accessEnv("NODE_ENV") === "production",
        //     maxAge: refreshTokenExpThreshold * 1000,
        // });
        delete resData?.refreshToken;
        delete resData?.data?.token;
        response.data = resData;
    }
    return res.status(response.status).send(response);
};

export const refreshToken = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const refreshToken = `${req.cookies["refreshToken"]}`;
    const currentToken = `${req.cookies["jwt"]}`;
    const response = await AuthModule.refreshToken(currentToken, refreshToken);
    if (response.status === 200) {
        const resData: any = response.data;
        res.cookie("jwt", resData.newToken, {
            httpOnly: true,
            secure: accessEnv("NODE_ENV") === "production",
            maxAge: refreshTokenExpThreshold * 1000,
        });
        // res.cookie("payload", btoa(JSON.stringify(resData.user)), {
        //     httpOnly: false,
        //     secure: accessEnv("NODE_ENV") === "production",
        //     maxAge: refreshTokenExpThreshold * 1000,
        // });
    } else {
        res.clearCookie("jwt");
        res.clearCookie("refreshToken");
        // res.clearCookie("payload");
    }
    delete response.data;
    return res.status(response.status).send(response);
};

export const logout = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const user = req.user;
    const refreshToken = `${req.cookies["refreshToken"]}`;
    const accessToken = `${req.cookies["jwt"]}`;
    const response = await AuthModule.logout(user, accessToken, refreshToken);
    res.clearCookie("jwt");
    res.clearCookie("refreshToken");
    // res.clearCookie("payload");
    return res.status(response.status).send(response);
};

export const signUp = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    const response = await AuthModule.signUp(data);
    return res.status(response.status).send(response);
};

export const forgotPassword = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const requestData = req.body || [];
    const response = await AuthModule.forgotPassword(requestData);
    return res.status(response.status).send(response);
};

export const resetPassword = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const requestData = req.body || [];
    const response = await AuthModule.resetPassword(requestData);
    return res.status(response.status).send(response);
};
