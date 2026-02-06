import { KeyValueObject } from "common";
import { getDatabaseModel } from "database/store";
import { response, Response } from "helpers/apiResponse";
import { CreateDivisionDto, UpdateDivisionDto } from "./division.dto";
import { logMessage } from "util/Logger";
import { Op } from "sequelize";
import { findOne, update } from "database";
import moment from "moment";
import DivisionService from "services/divisionService";
import { isEmpty } from "lodash";
import { divisionValidation } from "validators";
import ResourceService from "services/resourceService";
import { SessionUser } from "modules/auth/auth.dto";

export const deleteDivision = async (id: string): Promise<Response> => {
    try {
        const isAssignedResources = await findOne("RESOURCE", {
            divisionId: id,
            deletedAt: null,
        });

        if (isAssignedResources) {
            return response(true, 422, "This division has related resources");
        }

        const isAssignedTargtes = await findOne("TARGET", {
            divisionId: id,
            deletedAt: null,
        });

        if (isAssignedTargtes) {
            return response(true, 422, "This division has related targets");
        }

        // const division = getDatabaseModel("DIVISION");
        // const where = { where: { id } };
        // const currentData = await division.findOne(where);
        // currentData?.destroy();

        await update("DIVISION", {
            id,
            deletedAt: moment().unix(),
        });

        return response(false, 200, "Division deleted successfully.", { id });
    } catch (error) {
        console.log("Error: ", error);
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while deleting division.",
            {}
        );
    }
};

export const updateDivision = async (
    id: string,
    data: UpdateDivisionDto
): Promise<Response> => {
    try {
        const division = getDatabaseModel("DIVISION");
        const where = { where: { id } };
        const currentData = await division.findOne(where);

        if (!currentData) {
            return response(true, 404, "Division could not be found!");
        }
        const validationResult: Response = await divisionValidation.validateDivisionData(
            data
        );
        if (validationResult.error) {
            return validationResult;
        }
        const result = await division.update(data, where);

        if (!result) {
            return response(true, 500, "Error occured while updating division");
        }

        return response(false, 200, "Division updated successfully.", result);
    } catch (error) {
        console.log("Error: ", error);
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while updating division.",
            {}
        );
    }
};

export const createDivision = async (
    data: CreateDivisionDto
): Promise<Response> => {
    try {
        const divisionData: CreateDivisionDto = {
            name: data.name,
        };

        const validationResult: Response = await divisionValidation.validateDivisionData(
            data
        );
        if (validationResult.error) {
            return validationResult;
        }
        const division = getDatabaseModel("DIVISION");
        const res = await division.create(divisionData);

        if (!res) {
            return response(
                true,
                422,
                "Error occured while creating division."
            );
        }

        return response(false, 201, "Division Inserted Successfully", res);
    } catch (error) {
        console.log("Error: ", error);
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while creating division.",
            {}
        );
    }
};

export const getDivisionList = async (
    params: KeyValueObject
): Promise<Response> => {
    try {
        const page = params.current - 1;
        const limit = params.pageSize;
        const offset = page * limit;
        const { sort } = params;

        let order = [["name", "ASC"]];

        if (sort?.name) {
            order =
                sort?.name === "ascend"
                    ? [["name", "ASC"]]
                    : [["name", "DESC"]];
        }

        let options: any = { order };
        if (limit !== 0 && offset !== 0) {
            options = {
                ...options,
                offset: offset,
                limit: limit,
            };
        }

        let where: any = {
            deletedAt: null,
        };

        if (params.keywords) {
            where = {
                ...where,
                name: {
                    [Op.like]: `%${params.keywords}%`,
                },
            };
        }

        options = {
            ...options,
            where,
        };

        const dbModel = getDatabaseModel("DIVISION");
        const result = await dbModel.findAndCountAll(options);

        const res = {
            total: result.count,
            result: result.rows,
        };

        if (!result) {
            return response(true, 404, "Divisions could not be found", res);
        }

        return response(false, 200, "Divisions recieved successfully", res);
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(true, 500, "Error occurred while getting Divisions");
    }
};

export const getAvailableResDataByDivisionId = async (
    _loggedUser: SessionUser,
    divisionId: string,
    currentDate: number
): Promise<Response> => {
    try {
        const division = await findOne("DIVISION", {
            id: divisionId,
            deletedAt: null,
        });

        if (!division) {
            return response(true, 404, "Division does not exist.");
        }

        //get job unAssigned resources data
        const jobUnAssignedResIds = await ResourceService.getDivisionWiseUnAssignedResData(
            divisionId
        );

        //get job assigned currently available resources ids
        const jobAssignedAvailableResIds = await DivisionService.getJobAssignedDivisionAvailableResIds(
            currentDate,
            divisionId
        );

        //get job assigned currently unavailable resources ids
        const jobAssignedUnAvailbleResIds = await DivisionService.getJobAssignedDivisionUnAvailableResIds(
            currentDate,
            divisionId
        );

        let currentlyAvailableResIds: string[] = [];
        if (isEmpty(jobAssignedUnAvailbleResIds)) {
            currentlyAvailableResIds = jobAssignedAvailableResIds
        } else {
            const filteredAvailableResIds = jobAssignedAvailableResIds.filter(
                (res: string) => {
                    return !jobAssignedUnAvailbleResIds?.includes(res);
                }
            );
            currentlyAvailableResIds = filteredAvailableResIds
        }
        const availableDivisionResources: any[] = await DivisionService.getAvailableResDataById(
            currentlyAvailableResIds
        );
        const allAvailableResources = [
            ...availableDivisionResources,
            ...jobUnAssignedResIds,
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
            "Available Resource data of division retrieved successfully.",
            result[0] ? result : []
        );
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while getting Resource data by Division id"
        );
    }
};
