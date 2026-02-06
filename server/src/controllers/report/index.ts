import { Request, Response } from "express";
import { ProjectCostDto } from "modules/report/report.dto";
import {
    LevelModule,
    ReportModule,
    DivisionModule,
    SkillModule,
} from "modules";
import moment from "moment";

//get dashboard resources report utilization graph data
export const getResourcesUtilizationData = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const response = await ReportModule.getResourcesUtilizationData(loggedUser);
    return res.status(response.status).send(response);
};

//get dashboard resource report available skills graph data
export const getResourcesAvailableSkills = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const currentDate = req.query.date as string;
    const _currentDate: number = currentDate ? parseInt(currentDate) : 0;
    const response = await ReportModule.getAvailableSkillsData(
        loggedUser,
        _currentDate
    );
    return res.status(response.status).send(response);
};

//get level-wise number of resources that have not been assigned to a job under each division
export const getAvailableDivisionResources = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const currentDate = req.query.date as string;
    const _currentDate: number = currentDate ? parseInt(currentDate) : 0;
    const response = await ReportModule.getAvailableDivisionResources(
        loggedUser,
        _currentDate
    );
    return res.status(response.status).send(response);
};

// Number of employees that have not been assigned to a job under each level
export const getAvailableLevelResources = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const currentDate = req.query.date as string;
    const _currentDate: number = currentDate ? parseInt(currentDate) : 0;
    const response = await ReportModule.getAvailableLevelResources(
        loggedUser,
        _currentDate
    );
    return res.status(response.status).send(response);
};

// resources available in next month or next two month
export const getFutureAvailableResources = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user;
    const currentDate = req.query.date as string;
    const _currentDate: number = currentDate ? parseInt(currentDate) : 0;
    const response = await ReportModule.getFutureAvailableResources(
        loggedUser,
        _currentDate
    );
    return res.status(response.status).send(response);
};

//get monthly revenue and target data
export const getRevenueTargetData = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const response = await ReportModule.getRevenueTargetData(loggedUser);
    return res.status(response.status).send(response);
};

//get division wise average rate per resource
export const getDivisionWiseAveragreRate = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const response = await ReportModule.getDivisionWiseAveragreRate(loggedUser);
    return res.status(response.status).send(response);
};

//get level based average rate
export const getLevelBasedAvgRate = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user ? req.user : {};
    const response = await ReportModule.getLevelBasedAvgRate(loggedUser);
    return res.status(response.status).send(response);
};

// fetch resource timeline
export const getResourceTimeline = async (
    req: Request,
    res: Response
): Promise<Response> => {
    // const loggedUser = req.user ? req.user : {};
    const { keywords, from, to } = req.query;
    const _from = parseInt(from as string) || undefined;
    const _to = parseInt(to as string) || undefined;
    const _keywords = keywords ? (keywords as string) : null;

    const response = await ReportModule.getResourceTimeline(
        _from,
        _to,
        _keywords
    );
    return res.status(response.status).send(response);
};

export const getAvailableDataById = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { id, type, date } = req.query;
    const loggedUser = req.user;
    const filterType = type ? (type as string) : null;
    const filterId = id ? (id as string) : " ";
    const currentDate = date
        ? parseInt(date as string)
        : moment().startOf("day").unix();
    let response: any;
    if (filterType === "level") {
        response = await LevelModule.getAvailableDataByLevelId(
            loggedUser,
            filterId,
            currentDate
        );
    } else if (filterType === "level-nextMonth") {
        response = await LevelModule.getNextMonthAvailableResDataByLevelId(
            loggedUser,
            filterId,
            currentDate
        );
    } else if (filterType === "division") {
        response = await DivisionModule.getAvailableResDataByDivisionId(
            loggedUser,
            filterId,
            currentDate
        );
    } else if (filterType === "skill") {
        response = await SkillModule.getAvailableResDataBySkillId(
            loggedUser,
            filterId,
            currentDate
        );
    }
    return res.status(response?.status).send(response);
};

export const getRevenuePredictionData = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req?.user;
    const response = await ReportModule.getRevenuePredictionData(loggedUser);
    return res.status(response?.status).send(response);
};

export const exportReport = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req?.user;
    const { email, dateRange } = req?.body;
    const { currentDate, filter, params, sort, type } = req?.query;
    const requestData = {
        email,
        dateRange,
        queryOptions: {
            currentDate,
            filter,
            params,
            sort,
            type,
        },
    };

    let response: any;
    if (requestData?.queryOptions?.type === "jobList") {
        response = await ReportModule.exportPipelineReport(
            loggedUser,
            requestData
        );
    } else if (requestData?.queryOptions?.type === "all_resources") {
        response = await ReportModule.exportAllResourceAuditLogReport(
            loggedUser,
            requestData
        );
    } else if (requestData?.queryOptions?.type === "pipeline") {
        response = await ReportModule.exportPipelineAuditLogReport(
            loggedUser,
            requestData
        );
    } else if (requestData?.queryOptions?.type === "resourceList") {
        response = await ReportModule.exportResourceReport(
            loggedUser,
            requestData
        );
    }

    return res.status(response?.status).send(response);
};

export const getRevenueCostGraphData = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const loggedUser = req.user;
    const clientId: string = req.query?.client
        ? (req.query?.client as string)
        : "";

    const requestData: ProjectCostDto = {
        clientId: clientId,
    };
    const response = await ReportModule.getRevenueCostGraphData(
        loggedUser,
        requestData
    );
    return res.status(response.status).send(response);
};
