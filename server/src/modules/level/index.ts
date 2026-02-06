import { response, Response } from "helpers/apiResponse";
import { LevelCreateDto, UpdateLevelDto } from "./level.dto";
import { logMessage } from "util/Logger";
import LevelService from "services/levelServices";
import ResourceService from "services/resourceService";
import { isEmpty, uniqBy, uniq, orderBy } from "lodash";
import { levelValidation } from "validators";
import { findOne } from "database";
import { KeyValueObject } from "common";
import { SessionUser } from "modules/auth/auth.dto";
import moment from "moment";

export const createLevel = async (
    levelData: LevelCreateDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        const validationResult: Response = await levelValidation.validateLevelData(
            levelData
        );

        if (validationResult.error) {
            return validationResult;
        }

        const level = await LevelService.createLevel(levelData);

        if (isEmpty(level.id)) {
            return response(true, 500, "Error occured while creating level");
        }

        return response(false, 201, "Level inserted successfully", level);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while creating level");
    }
};

export const updateLevelById = async (
    levelData: UpdateLevelDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const level = await findOne("LEVEL", {
            id: levelData.levelId,
        });

        if (!level) {
            return response(true, 404, "Cannot find the level");
        }

        const validationResult: Response = await levelValidation.validateLevelData(
            levelData
        );

        if (validationResult.error) {
            return validationResult;
        }

        const updatedLevel = await LevelService.updateLevelById(levelData);

        if (!updatedLevel) {
            return response(
                true,
                500,
                "Error occured while updating the level"
            );
        }
        return response(false, 201, "Level Updated Successfully", updatedLevel);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while updating level");
    }
};

export const deleteLevelById = async (
    levelId: string,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        const level = await findOne("LEVEL", {
            id: levelId,
        });

        if (!level) {
            return response(true, 404, "Cannot find the level");
        }

        const assignedLevel = await findOne("RESOURCE", {
            levelId: levelId,
            deletedAt: null,
        });
        if (assignedLevel) {
            return response(true, 422, "This level has related resources.");
        }

        const result = await LevelService.deleteLevelById(levelId, loggedUser);
        if (!result) {
            return response(
                true,
                500,
                "Error occured while deleting the level"
            );
        }
        return response(false, 200, "Level Deleted Successfully");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while deleting level");
    }
};

export const getAllLevels = async (
    loggedUser: any,
    queryOptions: KeyValueObject
): Promise<Response> => {
    try {
        // if (loggedUser && loggedUser.role.name !== "ADMIN") {
        //     return response(true, 403, "Access Denied");
        // }
        const user = await findOne("USER", {
            id: loggedUser.id,
        });
        if (!user) {
            return response(true, 404, "User not found");
        }

        const levels = await LevelService.getAllLevels(queryOptions);

        if (!levels) {
            return response(true, 404, "Levels could not be found");
        }

        return response(false, 200, "Levels Retrieved Successfully", levels);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while retrieving levels");
    }
};

export const getAvailableDataByLevelId = async (
    _loggedUser: SessionUser,
    levelId: string,
    currentDate: number
): Promise<Response> => {
    try {
        const level = await findOne("LEVEL", {
            id: levelId,
        });

        if (!level) {
            return response(true, 404, "Level does not exist.");
        }
        //get level wise job unasssigned resources data
        const jobUnAssignedResources: any[] = await ResourceService.getLevelWiseUnAssignedResData(
            levelId
        );

        //get level wise job assigned available resources ids
        const jobAssignedAvailableResources: any[] = await LevelService.getJobAssignedLeveAvailableResIds(
            currentDate,
            levelId
        );

        //get level wise job assigned unavaialble resouces ids
        const jobAssignedUnAvailableResources: any[] = await LevelService.getJobAssignedLevelUnAvailableResIds(
            currentDate,
            levelId
        );
        let currentlyAvalaibleResources: string[] = [];

        if (isEmpty(jobAssignedUnAvailableResources)) {
            currentlyAvalaibleResources = jobAssignedAvailableResources;
        } else {
            const filteredAvailableResIds = jobAssignedAvailableResources.filter(
                (res: string) => {
                    return !jobAssignedUnAvailableResources?.includes(res);
                }
            );
            currentlyAvalaibleResources = filteredAvailableResIds;
        }

        const availableResourceList: any[] = await LevelService.getAvailableResDataById(
            currentlyAvalaibleResources,
            levelId
        );

        const allAvailableResources = [
            ...availableResourceList,
            ...jobUnAssignedResources,
        ];

        const groupByResId = allAvailableResources.reduce(
            (arr: any, obj: any) => {
                arr[obj.id] = arr[obj.id] || [];
                arr[obj.id].push(obj);
                return arr;
            },
            {}
        );

        let futureJobs: any[] = [];
        let pastJobs: any[] = [];

        Object.values(groupByResId).map((resourcJobGroup: any) => {
            resourcJobGroup.map((resource: any) => {
                if (resource.startDate > currentDate) {
                    const futureJob = {
                        ...resource,
                        isAvailable: false,
                    };
                    futureJobs.push(futureJob);
                } else {
                    const pastJob = {
                        ...resource,
                        isAvailable: true,
                    };
                    pastJobs.push(pastJob);
                }
            });
        });

        const resourceJobs: any = !isEmpty(futureJobs.concat(pastJobs))
            ? futureJobs.concat(pastJobs)
            : [];
        const uniqObjs: any = [];
        const dupeObjs: any = [];

        resourceJobs.forEach((obj: any) =>
            [uniqObjs, dupeObjs][
                +(
                    resourceJobs
                        .map((obj: any) => obj.id)
                        .filter((id: any) => id === obj.id).length > 1
                )
            ].push(obj)
        );
        const groupDupObjBYId = dupeObjs.reduce((arr: any, obj: any) => {
            arr[obj.id] = arr[obj.id] || [];
            arr[obj.id].push(obj);
            return arr;
        }, {});
        const firstDupObjEle = Object.values(groupDupObjBYId).map(
            (objArr: any) => {
                return objArr[0];
            }
        );

        const result = uniqObjs.concat(firstDupObjEle);
        return response(
            false,
            200,
            "Available Resource data of levels retrieved successfully.",
            result[0] ? result : []
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving available resource data of level"
        );
    }
};

export const getNextMonthAvailableResDataByLevelId = async (
    _loggedUser: SessionUser,
    levelId: string,
    currentDate: number
): Promise<Response> => {
    try {
        const { role, companyTimezone } = _loggedUser;
        if (
            (!_loggedUser && role.name !== "ADMIN") ||
            (!_loggedUser && role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        const level = await findOne("LEVEL", {
            id: levelId,
        });

        if (!level) {
            return response(true, 404, "Level does not exist.");
        }

        let nextMonthAvailableResources: any[] = [];
        let removabelResources: any[] = [];

        const availableLevelResources: any[] = await LevelService.getNextMonthAvailableResDataById(
            levelId
        );
        availableLevelResources.map((resource: any) => {
            let onGoingJobs: any[] = [];
            let upCommingJobs: any[] = [];
            if (!isEmpty(resource.jobs)) {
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
                removabelResources.push(resource.id);
            }

            //filter resources returning in next 30 days
            if (
                (!isEmpty(onGoingJobs) && !isEmpty(upCommingJobs)) ||
                (!isEmpty(onGoingJobs) && isEmpty(upCommingJobs))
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
                        nextMonthAvailableResources.push(resource);
                    } else {
                        removabelResources.push(resource.id);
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
                        nextMonthAvailableResources.push(resource);
                    } else if (
                        jobStartDateDiff <= 30 &&
                        jobEndDateDayDiff >= 30
                    ) {
                        removabelResources.push(resource.id);
                    } else if (jobStartDateDiff >= 30) {
                        nextMonthAvailableResources.push(resource);
                    }
                });
            } else if (!isEmpty(upCommingJobs) && isEmpty(onGoingJobs)) {
                const orderedUCommingJobs = orderBy(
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
                    removabelResources.push(resource.id);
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
                            nextMonthAvailableResources.push(resource);
                        } else if (
                            jobStartDateDiff <= 30 &&
                            jobEndDateDayDiff >= 30
                        ) {
                            removabelResources.push(resource.id);
                        } else if (jobStartDateDiff >= 30) {
                            nextMonthAvailableResources.push(resource);
                        }
                    });
                }
            } else if (isEmpty(onGoingJobs) && isEmpty(upCommingJobs)) {
                removabelResources.push(resource.id)
            }
        });
        let filterdResources: any[] = [];
        if (isEmpty(removabelResources)) {
            filterdResources = uniqBy(nextMonthAvailableResources, "id");
        } else {
            filterdResources = uniqBy(nextMonthAvailableResources, "id").filter(
                (resource: any) => {
                    return !uniq(removabelResources).includes(resource.id);
                }
            );
        }

        const result = filterdResources.map((resource: any) => {
            let onGoingJobs: any[] = [];
            let upCommingJobs: any[] = [];
            resource.jobs.map((job: any) => {
                if (job.endDate >= currentDate && job.startDate <= currentDate) {
                    onGoingJobs.push(job);
                } else if (job.startDate >= currentDate && job.endDate >= currentDate) {
                    upCommingJobs.push(job);
                }
            });
            if (isEmpty(upCommingJobs)) {
                return {
                    ...resource,
                    clientName: onGoingJobs[0].client.name,
                    startDate: onGoingJobs[0].startDate,
                    endDate: onGoingJobs[0].endDate,
                    returnPercentage: onGoingJobs[0].returnPercentage,
                    statusColor: onGoingJobs[0].status.colorCode,
                    statusName: onGoingJobs[0].status.name,
                    isAvailable: true,
                }
            } else {
                const orderedUpcommingJobs = orderBy(upCommingJobs, ["endDate"], ["asc"])
                return {
                    ...resource,
                    clientName: orderedUpcommingJobs[0].client.name,
                    startDate: orderedUpcommingJobs[0].startDate,
                    endDate: orderedUpcommingJobs[0].endDate,
                    returnPercentage: orderedUpcommingJobs[0].returnPercentage,
                    statusColor: orderedUpcommingJobs[0].status.colorCode,
                    statusName: orderedUpcommingJobs[0].status.name,
                    isAvailable: false,  
                }
            }
        })
        return response(
            false,
            200,
            "Available Resource data of levels retrieved successfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving next month available resource data of level"
        );
    }
};
