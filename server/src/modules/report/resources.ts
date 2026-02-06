/**
 * resource report module
 * created by - Anjula Madusanka
 */
import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import JobServices from "services/jobService";
import ResourceService from "services/resourceService";
import { findAll } from "database";
import skillService from "services/skillService";
import DivisionService from "services/divisionService";
import LevelServices from "services/levelServices";
import _ from "lodash";
import { reportGenerateQueue } from "../../queues/reportGenerate";
import ReportExport from "util/ReportExport";
import { convertTimeUnixToCompanyTimezone } from "util/utill";
import ResourceAuditLog from "modules/audit/resource";
import moment from "moment";
import { SessionUser } from "modules/auth/auth.dto";
import { ReportExportDto, ExportOptionDto } from "./report.dto";
import { STATUS_OPTIONS } from "util/constants";

/**
 * process dashboard resourece report utilization chart data
 * @param loggedUser request user
 * @returns object
 */
export const getResourcesUtilizationData = async (
    loggedUser: any
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        const allDivisionResources: any[] = await ResourceService.getAllDivisionResources();
        const jobResoureces: any[] = await JobServices.getJobAssignedDivisionResources();
        const allDivisions: any[] = await findAll("DIVISION", {
            deletedAt: null,
        });

        const divisionsJobData = allDivisionResources.map((division: any) => {
            let jobAssignedResource = jobResoureces.find((jobResource: any) => {
                if (jobResource.divisionId === division.divisionId) {
                    return jobResource.jobAssignedResourceCount;
                }
            });
            return {
                ...division,
                ...jobAssignedResource,
            };
        });

        const utilizationData = allDivisions.map((division: any) => {
            let allDivisionResourceData = divisionsJobData.find(
                (element: any) => {
                    if (element.divisionId === division.id) {
                        return element;
                    }
                }
            );
            return {
                ...division,
                ...allDivisionResourceData,
            };
        });
        const result = utilizationData.map((data: any) => {
            return {
                divisionId: data.id,
                divisionName: data.name,
                allDivisionResourceCount: data.allDivisionResourceCount
                    ? data.allDivisionResourceCount
                    : 0,
                jobAssignedResourceCount: data.jobAssignedResourceCount
                    ? data.jobAssignedResourceCount
                    : 0,
            };
        });
        return response(
            false,
            200,
            "Utilization data retrieved successfully",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving utilization data."
        );
    }
};

/**
 * process dashbaord resource report available skills graph data
 * @param loggedUser request user
 * @param currentDate number  - timestamp from front front end
 * @returns object
 */
export const getAvailableSkillsData = async (
    loggedUser: any,
    currentDate: number
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        //get unassigned resources ids
        const jobUnAssignedResources: any[] = await ResourceService.getUnassignedJobsResources();
        //get currently available resource ids
        const availableAssignedResource = await JobServices.getCurrentlyAvailableResources(
            currentDate
        );
        //get currently unavailable resoure ids
        const unAvailableAssignedResource = await JobServices.getCurrentlyNotAvailableResources(
            currentDate
        );

        const currentlyAvailableResIds: string[] = [];

        availableAssignedResource.map((res: any) => {
            if (!unAvailableAssignedResource.includes(res)) {
                currentlyAvailableResIds.push(res);
            }
        });

        const filterdResourceIds = [
            ...currentlyAvailableResIds,
            ...jobUnAssignedResources,
        ];

        const availableSkillsData: any[] = await skillService.getAvailableResourceSkills(
            filterdResourceIds
        );

        const allSkills: any[] = await findAll("SKILL", {
            deletedAt: null,
        });

        const mapAllData: any[] = allSkills.map((skill: any) => {
            let availableSkill = availableSkillsData.find((data: any) => {
                if (data.skillId === skill.id) {
                    return data;
                }
            });
            return {
                ...skill,
                ...availableSkill,
            };
        });

        const result = mapAllData.map((element: any) => {
            return {
                skillId: element.id,
                skillName: element.name,
                availableResourceCount: element.availableResourceCount
                    ? element.availableResourceCount
                    : 0,
            };
        });

        return response(
            false,
            200,
            "Available resources skills retrieved successfully",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error ocuured while retrieving resource available skills data."
        );
    }
};

/**
 * process dashboard resource report available divisions graph data
 * @param loggedUser reuest user
 * @param currentDate number  - timestamp from front front end
 * @returns object
 */
export const getAvailableDivisionResources = async (
    loggedUser: any,
    currentDate: number
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        const allDivisions: any[] = await DivisionService.getAllDivision();
        //get unassigned resources ids
        const jobUnAssignedResources: any[] = await ResourceService.getUnassignedJobsResources();
        //get currently available resource ids
        const availableAssignedResource = await JobServices.getCurrentlyAvailableResources(
            currentDate
        );
        //get currently unavailable resoure ids
        const unAvailableAssignedResource = await JobServices.getCurrentlyNotAvailableResources(
            currentDate
        );

        const currentlyAvailableResIds: string[] = [];

        availableAssignedResource.map((res: any) => {
            if (!unAvailableAssignedResource.includes(res)) {
                currentlyAvailableResIds.push(res);
            }
        });

        const filterdResourceIds = [
            ...currentlyAvailableResIds,
            ...jobUnAssignedResources,
        ];

        const levelWiseDivsionResources: any[] = await ResourceService.getLevelWiseAvailbelDivisionResources(
            filterdResourceIds
        );
        const countLevels = levelWiseDivsionResources.map((element: any) => {
            return {
                ...element,
                name: `${element.levelName}-(${element.shortLevel})`,
                availableResource: 1,
            };
        });

        const result = [...allDivisions, ...countLevels];

        return response(
            false,
            200,
            "Available division resources retrieved successfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving available division resources."
        );
    }
};

/**
 * process dashboard resource report available resoures graph data
 * @param loggedUser request user
 * @param currentDate number  - timestamp from front front end
 * @returns object
 */
export const getAvailableLevelResources = async (
    loggedUser: any,
    currentDate: number
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        const allLevels: any[] = await findAll("LEVEL", {
            deleted_at: null,
        });

        //get unassigned resources ids
        const jobUnAssignedResources: any[] = await ResourceService.getUnassignedJobsResources();
        //get currently available resource ids
        const availableAssignedResource = await JobServices.getCurrentlyAvailableResources(
            currentDate
        );
        //get currently unavailable resoure ids
        const unAvailableAssignedResource = await JobServices.getCurrentlyNotAvailableResources(
            currentDate
        );

        const currentlyAvailableResIds: string[] = [];

        availableAssignedResource.map((res: any) => {
            if (!unAvailableAssignedResource.includes(res)) {
                currentlyAvailableResIds.push(res);
            }
        });

        const filterdResourceIds = [
            ...currentlyAvailableResIds,
            ...jobUnAssignedResources,
        ];
        const availableLevelResources: any[] = await LevelServices.getAvailableLevelResources(
            filterdResourceIds
        );

        const allLevelsResourceAvalability: any[] = allLevels.map(
            (level: any) => {
                let allLevelsData = availableLevelResources.find(
                    (element: any) => {
                        if (element.levelId === level.id) {
                            return element;
                        }
                    }
                );
                return {
                    ...level,
                    ...allLevelsData,
                };
            }
        );

        const result = allLevelsResourceAvalability.map((levelData: any) => {
            return {
                levelId: levelData.id,
                shortName: levelData.shortName,
                toolTipTitle: `${levelData.name}-(${levelData.shortName})`,
                availableResourceCount: levelData.availableResourceCount
                    ? levelData.availableResourceCount
                    : 0,
            };
        });
        return response(
            false,
            200,
            "Avilable levels resources retrieved successfully.",
            result
        );
    } catch (error) {
        return response(
            true,
            500,
            "Error occured while retrieving available levels resources."
        );
    }
};

/**
 * process dashbaord resource report available resource in next month and
 * available resource in next two month graphs data
 * @param loggedUser request user
 * @param currentDate number  - timestamp from front front end
 * @returns object
 */
export const getFutureAvailableResources = async (
    loggedUser: SessionUser,
    currentDate: number
): Promise<Response> => {
    try {
        const { role, companyTimezone } = loggedUser;
        if (
            (!loggedUser && role.name !== "ADMIN") ||
            (!loggedUser && role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        // resources returning in next 60 days
        const allResourcesNextTwoMonth = await ResourceService.getFutureEndDatedJobResources(
            currentDate,
            60
        );

        const nextTwoMonthReturnResources: any[] = [];
        allResourcesNextTwoMonth.map((resource: any) => {
            if (!_.isEmpty(resource.jobs)) {
                const orderedJobList = _.orderBy(
                    resource.jobs,
                    ["endDate"],
                    ["asc"]
                );
                const firstJobDayDiff = moment(
                    moment
                        .unix(orderedJobList[0].endDate)
                        .tz(companyTimezone)
                        .format("YYYY-MM-DD")
                ).diff(
                    moment
                        .unix(currentDate)
                        .tz(companyTimezone)
                        .format("YYYY-MM-DD"),
                    "days"
                );

                if (firstJobDayDiff >= 0 && firstJobDayDiff <= 59) {
                    nextTwoMonthReturnResources.push({
                        ...resource.dataValues,
                        jobs: orderedJobList,
                    });
                }
            }
        });

        //resource returning in next 30 days
        const allResourcesNextMonth = await ResourceService.getFutureEndDatedJobResources(
            currentDate,
            30
        );
        const nextMonthReturnResourcesIds: any[] = [];
        const removableResourceIds: any[] = [];
        allResourcesNextMonth.map((resource: any) => {
            let onGoingJobs: any[] = [];
            let upCommingJobs: any[] = [];
            if (!_.isEmpty(resource.jobs)) {
                //filter resource upcommingJobs and onGoingJobs
                resource.jobs.map((job: any) => {
                    if (
                        job.startDate <= currentDate &&
                        job.endDate >= currentDate
                    ) {
                        onGoingJobs.push(job);
                    } else if (
                        job.startDate >= currentDate &&
                        job.endDate >= currentDate
                    ) {
                        upCommingJobs.push(job);
                    }
                });
            } else {
                removableResourceIds.push(resource.id);
            }

            //filter resources returning in next 30 days
            if (
                (!_.isEmpty(onGoingJobs) && !_.isEmpty(upCommingJobs)) ||
                (!_.isEmpty(onGoingJobs) && _.isEmpty(upCommingJobs))
            ) {
                onGoingJobs.map((onGoingJob: any) => {
                    const jobEndDateDayDiff = moment(
                        moment
                            .unix(onGoingJob.endDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD")
                    ).diff(
                        moment
                            .unix(currentDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD"),
                        "days"
                    );

                    if (jobEndDateDayDiff <= 29) {
                        nextMonthReturnResourcesIds.push(resource.id);
                    } else {
                        removableResourceIds.push(resource.id);
                    }
                });

                upCommingJobs.map((upCommingJob: any) => {
                    const jobEndDateDayDiff = moment(
                        moment
                            .unix(upCommingJob.endDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD")
                    ).diff(
                        moment
                            .unix(currentDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD"),
                        "days"
                    );
                    const jobStartDateDiff = moment(
                        moment
                            .unix(upCommingJob.startDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD")
                    ).diff(
                        moment
                            .unix(currentDate)
                            .tz(companyTimezone)
                            .format("YYYY-MM-DD"),
                        "days"
                    );
                    if (jobStartDateDiff <= 29 && jobEndDateDayDiff <= 29) {
                        nextMonthReturnResourcesIds.push(resource.id);
                    } else if (
                        jobStartDateDiff <= 30 &&
                        jobEndDateDayDiff >= 30
                    ) {
                        removableResourceIds.push(resource.id);
                    } else if (jobStartDateDiff >= 30) {
                        nextMonthReturnResourcesIds.push(resource.id);
                    }
                });
            } else if (!_.isEmpty(upCommingJobs) && _.isEmpty(onGoingJobs)) {
                const orderedUCommingJobs = _.orderBy(
                    upCommingJobs,
                    ["endDate"],
                    ["asc"]
                );
                const firstJobStartDateDiff = moment(
                    moment
                        .unix(orderedUCommingJobs[0].startDate)
                        .tz(companyTimezone)
                        .format("YYYY-MM-DD")
                ).diff(
                    moment
                        .unix(currentDate)
                        .tz(companyTimezone)
                        .format("YYYY-MM-DD"),
                    "days"
                );
                if (firstJobStartDateDiff >= 30) {
                    removableResourceIds.push(resource.id);
                } else if (firstJobStartDateDiff <= 30) {
                    upCommingJobs.map((upCommingJob: any) => {
                        const jobEndDateDayDiff = moment(
                            moment
                                .unix(upCommingJob.endDate)
                                .tz(companyTimezone)
                                .format("YYYY-MM-DD")
                        ).diff(
                            moment
                                .unix(currentDate)
                                .tz(companyTimezone)
                                .format("YYYY-MM-DD"),
                            "days"
                        );
                        const jobStartDateDiff = moment(
                            moment
                                .unix(upCommingJob.startDate)
                                .tz(companyTimezone)
                                .format("YYYY-MM-DD")
                        ).diff(
                            moment
                                .unix(currentDate)
                                .tz(companyTimezone)
                                .format("YYYY-MM-DD"),
                            "days"
                        );
                        if (jobStartDateDiff <= 29 && jobEndDateDayDiff <= 29) {
                            nextMonthReturnResourcesIds.push(resource.id);
                        } else if (
                            jobStartDateDiff <= 30 &&
                            jobEndDateDayDiff >= 30
                        ) {
                            removableResourceIds.push(resource.id);
                        } else if (jobStartDateDiff >= 30) {
                            nextMonthReturnResourcesIds.push(resource.id);
                        }
                    });
                }
            } else if (_.isEmpty(onGoingJobs) && _.isEmpty(upCommingJobs)) {
                removableResourceIds.push(resource.id);
            }
        });

        let filteredNextMonthReturnResourceIds: string[] = [];

        if (_.isEmpty(removableResourceIds)) {
            filteredNextMonthReturnResourceIds = _.uniq(
                nextMonthReturnResourcesIds
            );
        } else {
            filteredNextMonthReturnResourceIds = _.uniq(
                nextMonthReturnResourcesIds
            ).filter((id: string) => {
                return !_.uniq(removableResourceIds).includes(id);
            });
        }
        const allLevels: any[] = await findAll("LEVEL", {
            deletedAt: null,
        });

        const availableNextMonthResData: any[] = await ResourceService.getNaxtMonthAvailableResCount(
            filteredNextMonthReturnResourceIds
        );

        const allLevelsResourceNextMonthAvalability: any[] = allLevels.map(
            (level: any) => {
                let allLevelsData = availableNextMonthResData.find(
                    (element: any) => {
                        if (element.levelId === level.id) {
                            return element;
                        }
                    }
                );
                return {
                    ...level,
                    ...allLevelsData,
                };
            }
        );

        const nextMonthAvailableResources: any[] = allLevelsResourceNextMonthAvalability.map(
            (levelData: any) => {
                return {
                    levelId: levelData.id,
                    shortName: levelData.shortName,
                    toolTipTitle: `${levelData.name}-(${levelData.shortName})`,
                    count: levelData.resCount ? levelData.resCount : 0,
                };
            }
        );
        const result = {
            nextMonthAvailableResources,
            nextTwoMonthReturnResources,
        };

        return response(
            false,
            200,
            "Resources available in future retrieved successfully.",
            result
        );
    } catch (error) {
        return response(
            true,
            500,
            "Error occured while retriving resources available in future."
        );
    }
};

export const getResourceTimeline = async (
    from: number | undefined,
    to: number | undefined,
    keywords: string | null = null
): Promise<Response> => {
    try {
        const result = await ResourceService.getResourceTimelineData(
            from,
            to,
            keywords
        );

        if (!result) {
            return response(true, 404, "Timeline could not be found");
        }

        const resources: any[] = [];
        let leaves: any[] = [];
        let jobs: any[] = [];

        for (const element of result) {
            leaves = [...leaves, ...(element?.leaves || [])];
            jobs = [...jobs, ...(element?.jobs || [])];
            delete element.jobs;
            delete element.leaves;
            resources.push(element);
        }

        return response(false, 200, "Timeline retrieving successfully.", {
            resources,
            leaves,
            jobs,
        });
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while retrieving timeline",
            {}
        );
    }
};
/**
 * export the all resource audit log report - accessible only for super admin
 * @param loggedUser SessionUser - request user
 * @param requestData ReportExportDto - options for process audit data
 * @returns
 */
export const exportAllResourceAuditLogReport = async (
    loggedUser: SessionUser,
    requestData: ReportExportDto
): Promise<Response> => {
    try {
        const { email, queryOptions, dateRange } = requestData;

        await reportGenerateQueue(
            {
                email,
                queryOptions,
                loggedUser,
                dateRange,
            },
            "ALL_RESOURCE_AUDIT_LOG"
        );
        return response(
            false,
            201,
            "All resource audit log Report Sent Successfully"
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while exporting all resource audit log",
            {}
        );
    }
};

const formatResourceStatusOptions = (key: string, isResigned: boolean) => {
    let statusOption: string = "-";
    if (!isResigned) {
        statusOption = "Active";
    } else {
        switch (key) {
            case "resigned":
                statusOption = STATUS_OPTIONS.resigned;
                break;
            case "contract_ended":
                statusOption = STATUS_OPTIONS.contract_ended;
                break;
            case "terminated":
                statusOption = STATUS_OPTIONS.terminated;
                break;
            default:
                statusOption = "-";
                break;
        }
    }
    return statusOption;
};

/**
 * generate all resoource audit log report
 * @param exportOptions ExportOptionDto -options list for process data
 * @param callback call back function from mail queue
 * @returns
 */
export const generateAllResourceAuditLogReport = async (
    exportOptions: ExportOptionDto,
    callback: Function
): Promise<void> => {
    try {
        const { email, loggedUser, dateRange } = exportOptions;
        const companyTimezone = loggedUser?.companyTimezone
            ? loggedUser?.companyTimezone
            : "";
        const auditLog = new ResourceAuditLog();
        const auditLogData = await auditLog.get(dateRange);
        const dateRangeStartDate = moment(
            convertTimeUnixToCompanyTimezone(
                dateRange?.startDate,
                "YYYY-MM-DD",
                companyTimezone
            ),
            "YYYY-MM-DD"
        )
            .add(1, "days")
            .format("YYYY-MM-DD");
        const dateRangeEndDate = convertTimeUnixToCompanyTimezone(
            dateRange?.endDate,
            "YYYY-MM-DD",
            companyTimezone
        );

        const processData = auditLogData?.map((data: any) => {
            const nextState = JSON.parse(data?.nextState);
            const skillList = nextState?.resourceSkills
                ?.map((skill: any) => skill?.name)
                .join();
            return {
                employeeCode: nextState?.employee_code,
                name: nextState?.name,
                empType: nextState?.employee_type?.shortName
                    ? nextState?.employee_type?.shortName
                    : "-",
                division: nextState?.division?.name,
                level: nextState?.level?.shortName,
                cmStartDate: nextState?.cloudMarcStartDate
                    ? moment
                          .unix(nextState?.cloudMarcStartDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                contractEndDate: nextState?.contractEndDate
                    ? moment
                          .unix(nextState?.contractEndDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                skills: skillList ? skillList : "-",
                location:
                    _.trim(nextState?.location).length !== 0
                        ? nextState?.location
                        : "-",
                shore: nextState?.shore ? _.capitalize(nextState?.shore) : "-",
                address: nextState?.address ? nextState?.address : "-",
                email: nextState?.email ? nextState?.email : "-",
                phoneNumber: nextState?.phoneNumber
                    ? nextState?.phoneNumber
                    : "-",
                costPerDay: `$${Number(nextState?.costPerDay).toFixed(2)}`,
                contractType: nextState?.contractType
                    ? nextState?.contractType === "fte_package"
                        ? "FTE Package"
                        : nextState?.contractType === "contractor_daily_rate"
                        ? "Contractor Daily Rate"
                        : "-"
                    : "-",
                salary: nextState?.salary
                    ? `$${Number(nextState?.salary).toFixed(2)}`
                    : "-",
                staffCare: nextState?.staffCare ? nextState?.staffCare : "-",
                statusOption: formatResourceStatusOptions(
                    nextState?.statusOption,
                    nextState?.isResigned
                ),
                comments: nextState?.comments ? nextState?.comments : "-",
                createdAt: data?.createdDate
                    ? convertTimeUnixToCompanyTimezone(
                          data?.createdDate,
                          "YYYY-MM-DD",
                          companyTimezone
                      )
                    : "-",
                createdBy: data?.createdUserData?.id
                    ? data?.createdUserData?.firstName
                          .concat(" ")
                          .concat(data?.createdUserData?.lastName)
                    : "-",
                updatedAt: data?.updatedDate
                    ? convertTimeUnixToCompanyTimezone(
                          data?.updatedDate,
                          "YYYY-MM-DD",
                          companyTimezone
                      )
                    : "-",
                updatedBy: data?.updatedUserData?.id
                    ? data?.updatedUserData?.firstName
                          .concat(" ")
                          .concat(data?.updatedUserData?.lastName)
                    : "-",
            };
        });
        const reportExport = new ReportExport();
        await reportExport.sendReport({
            data: processData,
            reportName: `All_resource_Audit_Trail - ${
                dateRangeStartDate === dateRangeEndDate
                    ? dateRangeStartDate
                    : `${dateRangeStartDate} - ${dateRangeEndDate}`
            }`,
            exportType: "EXCEL",
            reportType: "ALL_RESOURCE",
            template: "ALL_RESOURCE_AUDIT_LOG",
            email,
            lastUpdatedOn: `${moment()
                .tz(companyTimezone)
                .format("DD/MM/YYYY hh:mm A")}`,
            fileName: "all_resource_audit_trail",
            timestamp: moment().tz(companyTimezone).format("YYYY-MM-DD HH:mm "),
        });
        callback();
        return;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        callback(error);
    }
};

/**
 * resource report export
 * @param loggedUser SessionUser - logged user data
 * @param requestData ReportExportDto - request data for process  report data
 * @returns
 */
export const exportResourceReport = async (
    loggedUser: SessionUser,
    requestData: ReportExportDto
): Promise<Response> => {
    try {
        const { email, queryOptions } = requestData;
        const { role } = loggedUser;
        if (!loggedUser && role.name !== "MANAGER") {
            return response(true, 403, "Access Denied");
        }
        if (!loggedUser && role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        await reportGenerateQueue(
            {
                email,
                queryOptions,
                loggedUser,
            },
            "RESOURCE_LIST"
        );
        return response(false, 200, "Pipeline Report Sent Successfully");
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while creating pieline report",
            {}
        );
    }
};

/**
 * generate resource list
 * @param exportOption ExportOptionDto - option data for query report data
 * @param callback callback function from queue
 * @returns
 */
export const generateResourceListReport = async (
    exportOption: ExportOptionDto,
    callback: Function
): Promise<void> => {
    try {
        const { email, queryOptions, loggedUser } = exportOption;

        const companyTimezone = loggedUser?.companyTimezone
            ? loggedUser?.companyTimezone
            : "";

        const resourceData = await ResourceService.getAllResources({
            ...queryOptions,
            action: "export",
        });

        const params: any = queryOptions?.params
            ? JSON.parse(queryOptions?.params)
            : null;

        const processedData = resourceData?.result?.map((resource: any) => {
            const skillList = JSON?.parse(resource?.skills)
                ?.map((skill: any) => skill?.skillName)
                .filter((name: string) => name !== null);
            return {
                employeeCode: resource?.employeeCode,
                name: resource?.resourceName,
                empType: resource?.employee_type?.shortName,
                division: resource?.division?.divisionName,
                level: resource?.levels?.shortName,
                contractStartDate: resource?.contractStartDate
                    ? moment
                          .unix(resource?.contractStartDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                contractEndDate: resource?.contractEndDate
                    ? moment
                          .unix(resource?.contractEndDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                skills: _.uniq(skillList)?.length
                    ? _.uniq(skillList).join()
                    : "-",
                location:
                    _.trim(resource?.location).length !== 0
                        ? resource?.location
                        : "-",
                shore: resource?.shore ? _.capitalize(resource?.shore) : "-",
                address: resource?.address ? resource?.address : "-",
                email: resource?.email ? resource?.email : "-",
                phoneNumber: resource?.phoneNumber
                    ? resource?.phoneNumber
                    : "-",
                costPerDay: `$${Number(resource?.costPerDay).toFixed(2)}`,
                contractType: resource?.contractType
                    ? resource?.contractType === "fte_package"
                        ? "FTE Package"
                        : resource?.contractType === "contractor_daily_rate"
                        ? "Contractor Daily Rate"
                        : "-"
                    : "-",
                salary: resource?.salary
                    ? `$${Number(resource?.salary).toFixed(2)}`
                    : "-",
                staffCare: resource?.staffCare ? resource?.staffCare : "-",
                statusOption: formatResourceStatusOptions(
                    resource?.statusOption,
                    resource?.isResigned
                ),
                statusChangedDate: resource?.statusChangedDate
                    ? moment
                          .unix(resource?.statusChangedDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                comments: resource?.comments ? resource?.comments : "-",
            };
        });

        const reportExport = new ReportExport();
        await reportExport.sendReport({
            data: processedData,
            reportName: `${_.startCase(
                params?.resourceFilterType
            )}_${moment.unix(queryOptions?.currentDate).format("YYYY-MM-DD")}`,
            exportType: "EXCEL",
            reportType: "ALL_RESOURCE",
            template: "RESOURCE_LIST",
            email,
            lastUpdatedOn: `${moment()
                .tz(companyTimezone)
                .format("DD/MM/YYYY hh:mm A")}`,
            fileName: `${queryOptions?.type}`,
            timestamp: moment().tz(companyTimezone).format("YYYY-MM-DD HH:mm "),
            columnOptions: { resourceFilterType: params?.resourceFilterType },
        });
        callback();
        return;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        callback(error);
    }
};
