import * as express from "express";

export interface Response {
    error: boolean;
    status: number;
    message?: null | string;
    data?: null | object;
}

interface ResponseData {
    status: boolean;
    message: string | Array<object>;
    data?: object | null;
}

export const notFound = (
    res: express.Response,
    msg: string
): express.Response => {
    const resData: ResponseData = {
        status: false,
        message: msg,
    };
    return res.status(404).json(resData);
};

export const response = (
    error: boolean,
    status: number,
    message: null | string = null,
    data: null | object = null
): Response => {
    return {
        error,
        status,
        message: message,
        data: data,
    };
};

export const success = (
    res: express.Response,
    msg: string,
    data: null | object = null
): express.Response => {
    const resData: ResponseData = {
        status: true,
        message: msg,
        data: data,
    };
    return res.status(200).json(resData);
};

export const unAuthorizedError = (
    res: express.Response,
    msg: string
): express.Response => {
    const resData: ResponseData = {
        status: false,
        message: msg,
    };
    return res.status(401).json(resData);
};

export const validationError = (
    res: express.Response,
    msg: Array<object>,
    data: null | object
): express.Response => {
    const resData: ResponseData = {
        status: false,
        message: msg,
        data: data,
    };
    return res.status(422).json(resData);
};
