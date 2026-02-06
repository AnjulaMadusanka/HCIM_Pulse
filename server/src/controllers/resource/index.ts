import { Request, Response } from "express";
import moment from "moment";
import { ResourceModule } from "modules";
import fs from "fs";
import { parseFile } from "fast-csv";

export const createResource = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const name: string = req.body.name ? req.body.name : " ";
    const divisionId: string = req.body.divisionId ? req.body.divisionId : " ";
    const levelId: string = req.body.levelId ? req.body.levelId : " ";
    const skillIds: Array<string> = req.body.skillIds ? req.body.skillIds : [];
    const isNewResource: boolean = req.body.isNewResource
        ? req.body.isNewResource
        : false;
    const email: string = req.body.email ? req.body.email : " ";
    const location: string = req.body.location ? req.body.location : " ";
    const address: string = req.body.address ? req.body.address : null;
    const phoneNo: string = req.body.phoneNo ? req.body.phoneNo : null;
    const recruitementDate: number | null = req.body.recruitementDate
        ? moment(new Date(req.body.recruitementDate)).unix()
        : null;
    const costPerDay: number = req.body.costPerDay
        ? parseFloat(req.body.costPerDay)
        : 0;
    const loggedUser: any = req.user ? req.user : {};
    const contractStartDate: number | null = req.body.contractStartDate
        ? moment(new Date(req.body.contractStartDate)).unix()
        : null;
    const contractEndDate: number | null = req.body.contractEndDate
        ? moment(new Date(req.body.contractEndDate)).unix()
        : null;
    const contractType: any = req.body.contractType;
    const salary: any = req.body.salary ? parseFloat(req.body.salary) : null;
    const employeeTypeId: string = req.body.employeeTypeId
        ? req.body.employeeTypeId
        : " ";
    const shore: string = req.body.shore ? req.body.shore : " ";
    const staffCare: any = req.body.staffCare;

    const requestData = {
        name,
        divisionId,
        levelId,
        skillIds,
        isNewResource,
        email,
        location,
        address,
        phoneNo,
        costPerDay,
        recruitementDate,
        contractStartDate,
        contractEndDate,
        contractType,
        salary,
        employeeTypeId,
        shore,
        staffCare,
    };
    const response = await ResourceModule.createResource(
        requestData,
        loggedUser
    );
    return res.status(response.status).send(response);
};

export const getAllResources = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const { params, sort, filter, type } = req.query;

    const queryOptions = {
        params,
        sort,
        filter,
        type,
    };
    const response = await ResourceModule.getAllResources(
        loggedUser,
        queryOptions
    );
    return res.status(response.status).send(response);
};

export const deleteResourceById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { params, user: loggedUser, body } = req;
    const resourceId: string = params.resourceId;
    const resourceType: any = body.resourceType;

    const response = await ResourceModule.deleteResourceById(
        resourceId,
        loggedUser,
        resourceType
    );

    return res.status(response.status).send(response);
};

export const updateResourceById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser: any = req.user ? req.user : {};
    const resourceId: string = req.params.resourceId
        ? req.params.resourceId
        : "";
    const requestData = req.body ? req.body : {};
    let response: any;
    if (
        requestData?.actionType === "resigned" ||
        requestData?.actionType === "view"
    ) {
        response = await ResourceModule.resignResource(loggedUser, requestData);
    } else if (requestData?.actionType === "activated") {
        response = await ResourceModule.activeResource(loggedUser, requestData);
    } else {
        response = await ResourceModule.updateResourceById(
            resourceId,
            requestData,
            loggedUser
        );
    }

    return res.status(response.status).send(response);
};

export const tagResources = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const requestData = req.body;
    const response = await ResourceModule.tagResources(requestData);
    return res.status(response.status).send(response);
};

export const getResourceAvailabilty = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { keywords, from, to } = req.query;
    const _from = parseInt(from as string) || undefined;
    const _to = parseInt(to as string) || undefined;
    const _keywords = keywords ? (keywords as string) : null;
    const loggedUser = req?.user;

    const response = await ResourceModule.getResourceAvailabilty(
        _from,
        _to,
        _keywords,
        loggedUser
    );
    return res.status(response.status).send(response);
};

export const getResourceById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const resourceId = req.params.id;
    const queryOptions = {};

    const response = await ResourceModule.getResourceById(
        resourceId,
        queryOptions
    );
    return res.status(response.status).send(response);
};

export const bulkUpload = async (req: Request, res: Response) => {
    const file = req.file;
    const records: Array<any> = [];

    parseFile(file.path)
        .on("data", (data) => {
            records.push({
                name: data[0],
                division: data[1],
                level: data[2],
                recruitmentDate: data[3],
                skils: data[4]?.split("-"),
            });
        })
        .on("end", () => {
            fs.unlinkSync(file.path);
        });

    const response = await ResourceModule.bulkInsert(records);

    return res.status(response.status).send(response);
};

export const validateSaveData = async (req: Request, res: Response) => {
    const data: any = req.body || {};

    const response = await ResourceModule.validateSaveData(data);
    return res.status(response.status).send(response);
};
