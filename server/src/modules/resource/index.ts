import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import {
    CreateResourceDto,
    UpdateResourceDto,
} from "./resource.dto";
import {
    bulkCreate,
    bulkUpdate,
    create,
    findAll,
    findAndCountAll,
    findOne,
    update,
} from "database";
import { getSequelize as sequelize } from "database/datasource";
import { Transaction } from "sequelize";
import { resourceValidation } from "validators";
import { KeyValueObject } from "common";
import { isEmpty, isNil, isUndefined } from "lodash";
import ResourceService from "services/resourceService";
import DivisionService from "services/divisionService";
import LevelService from "services/levelServices";
import moment from "moment";
import skillService from "services/skillService";
import JobService from "services/jobService";
import { Op } from "sequelize";
import ResourceAuditLog from "modules/audit/resource";
import { SessionUser } from "modules/auth/auth.dto";

export const createResource = async (
    requestData: CreateResourceDto,
    loggedUser: any
): Promise<Response> => {
    try {
        const {
            name,
            divisionId,
            levelId,
            location,
            address,
            email,
            phoneNo,
            costPerDay,
            isNewResource,
            recruitementDate,
            skillIds,
            contractStartDate,
            contractEndDate,
            contractType,
            salary,
            employeeTypeId,
            shore,
            staffCare,
        } = requestData;

        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }

        const validationResult: Response = await resourceValidation.validateResourceData(
            requestData
        );
        if (validationResult.error) {
            return validationResult;
        }

        const prefix = "CM";
        const dataLength = await findAndCountAll("RESOURCE");
        const count = `${dataLength.count + 1}`;
        const suffix = count.padStart(5, "0");
        const generatedId = prefix.concat(suffix) as string;
        const createdBy = loggedUser?.id ? loggedUser?.id : null;

        const connections: any = sequelize();

        const result = await connections.hcim.transaction(
            async (t: Transaction) => {
                // create resource
                const resource = await create(
                    "RESOURCE",
                    {
                        employee_code: generatedId,
                        name,
                        divisionId,
                        levelId,
                        location,
                        address,
                        email,
                        phoneNo,
                        costPerDay,
                        isNewResource,
                        recruitementDate,
                        contractStartDate,
                        contractEndDate,
                        contractType,
                        salary,
                        employeeTypeId,
                        shore,
                        staffCare,
                        createdBy,
                    },
                    { transaction: t }
                );

                const resourceId = resource.id;
                const resourceSkill = skillIds.map((skillId) => {
                    return { resourceId, skillId };
                });

                const skillAssigned = await bulkCreate(
                    "RESOURCE_SKILL",
                    resourceSkill,
                    { transaction: t }
                );

                if (!skillAssigned) {
                    return response(true, 400, "Faild to assign skills");
                }
                return { ...resource, skillIds };
            }
        );
        if (!result) {
            return response(
                true,
                500,
                "Error occured while creating new resource"
            );
        }
        const createdResource = await ResourceService.getResourceById(
            result?.id,
            {}
        );

        const auditLogData = createdResource?.dataValues;
        new ResourceAuditLog().create({
            prevStateData: null,
            nextStateData: auditLogData,
            createdAt: auditLogData.createdAt,
            recordId: auditLogData?.id,
            createdBy: auditLogData?.createdBy,
            updatedAt: null,
            updatedBy: null,
        });
        return response(
            false,
            201,
            "Resource has been succeffully created",
            result
        );
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(
            true,
            500,
            "Error occurred while creating resource",
            {}
        );
    }
};

export const getAllResources = async (
    loggedUser: any,
    queryOptions: KeyValueObject
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }

        const user = await findOne("USER", {
            id: loggedUser.id,
        });

        if (!user) {
            return response(true, 404, "User could not be found");
        }

        const resources = await ResourceService.getAllResources(queryOptions);
        if (!resources) {
            return response(true, 404, "Resouces could not be found");
        }

        return response(
            false,
            200,
            "Resources retrieving successfully.",
            resources
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while retrieving resources",
            {}
        );
    }
};

export const deleteResourceById = async (
    resourceId: string,
    loggedUser: any,
    resourceType: string
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }

        let resource: any;
        if (resourceType === "active") {
            resource = await findOne("RESOURCE", {
                id: resourceId,
                deletedAt: null,
            });
        } else {
            let where: any = {
                deletedAt: { [Op.ne]: null },
                isResigned: true,
            };
            resource = await findOne("RESOURCE", where);
        }

        if (!resource) {
            return response(true, 404, "Resource could not found");
        }

        const jobResource = await JobService.getJobByResourceId(resourceId);
        if (!isEmpty(jobResource)) {
            return response(
                true,
                422,
                "This resource has been assigned to job(s)"
            );
        }
        const leaveResource = await findOne("LEAVE", {
            resourceId: resourceId,
            deletedAt: null,
        });
        if (leaveResource) {
            return response(
                true,
                422,
                "This resource has been assigned to leave(s)"
            );
        }
        const assignedSkill = await findAll("RESOURCE_SKILL", {
            resourceId: resourceId,
        });

        const connections: any = sequelize();
        const result = await connections.hcim.transaction(
            async (t: Transaction) => {
                if (assignedSkill) {
                    //delete assigned skills
                    await ResourceService.deleteAssignedSkills(resourceId, t);
                }
                // delete resource
                const deleteResource = await ResourceService.deleteResourceById(
                    resourceId,
                    t,
                    loggedUser
                );
                return deleteResource;
            }
        );

        if (!result) {
            return response(true, 500, "Error occured while deleting resource");
        }
        return response(false, 200, "Resource deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while deleting resource",
            {}
        );
    }
};

export const updateResourceById = async (
    id: string,
    requestData: UpdateResourceDto,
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
        const resourceData = await findOne("RESOURCE", {
            id: id,
        });

        const prevResourceData = await ResourceService.getResourceById(id, {});
        if (!resourceData) {
            return response(true, 404, "Resource could not be found.");
        }
        const validationResult: Response = await resourceValidation.validateResourceData(
            {
                ...requestData,
                resourceId: resourceData.id,
                levelId: resourceData.levelId,
                divisionId: resourceData.divisionId,
            }
        );
        if (validationResult.error) {
            return validationResult;
        }

        const updatedBy = loggedUser?.id ? loggedUser?.id : null;
        const connections: any = sequelize();
        const result = await connections.hcim.transaction(
            async (t: Transaction) => {
                const resource = await update(
                    "RESOURCE",
                    { ...requestData, updatedBy },
                    {
                        transaction: t,
                    }
                );

                const assignedSkill = await findAll("RESOURCE_SKILL", {
                    resourceId: id,
                });

                if (!isUndefined(requestData.skillIds)) {
                    if (assignedSkill) {
                        //delete assigned skills
                        await ResourceService.deleteAssignedSkills(id, t);
                    }
                    const resourceSkill = requestData?.skillIds
                        .filter((skillId) => !isNil(skillId))
                        .map((skillId) => {
                            return { resourceId: id, skillId };
                        });
                    const skills = await bulkUpdate(
                        "RESOURCE_SKILL",
                        resourceSkill,
                        { transaction: t }
                    );

                    if (!skills) {
                        return response(true, 400, "Faild to assign skills");
                    }
                    return { ...resource, skills };
                }
                return resource;
            }
        );

        const updated = await ResourceService.getResourceById(id, {});
        const auditLogData = updated?.dataValues;
        new ResourceAuditLog().update({
            prevStateData: prevResourceData?.dataValues,
            nextStateData: auditLogData,
            createdAt: auditLogData.createdAt,
            recordId: id,
            createdBy: auditLogData?.createdBy,
            updatedAt: auditLogData?.updatedAt,
            updatedBy: auditLogData?.updatedBy,
        });

        if (!result) {
            return response(true, 500, "Error occured while updating resource");
        }
        return response(false, 200, "Resource updated successfully", {
            ...result,
            ...updated?.dataValues,
        });
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while updating resource",
            {}
        );
    }
};

export const tagResources = async (requestData: any): Promise<Response> => {
    try {
        let result: any;
        let data: any;
        const resourceId = requestData.map((data: any) => {
            return data.resourceId;
        });

        if (isEmpty(resourceId)) {
            return response(
                true,
                422,
                "Please select one or more resources to apply tag(s)"
            );
        }

        if (resourceId[0] === "all") {
            const allResources = await findAll("RESOURCE");
            const skillIds = requestData.map((data: any) => {
                return data.skillIds;
            });
            const allResourceSkills = allResources.map((resource: any) => {
                return {
                    resourceId: resource.id,
                    skillIds: skillIds[0],
                };
            });
            data = allResourceSkills;
        } else {
            data = requestData;
        }

        for (const resource of data) {
            const resourceId = resource.resourceId;

            const resouceSkills = await ResourceService.getSkillsByResourceId(
                resourceId
            );

            const resourceSkillsArr: string[] = [];

            resouceSkills.map((skill: any) => {
                resourceSkillsArr.push(skill.skillId);
            });

            const tagSkillsArr: string[] = resource.skillIds;

            const newAddedSkills: string[] = tagSkillsArr.filter(
                (skillId) => !resourceSkillsArr.includes(skillId)
            );

            const resourceSkill = newAddedSkills.map((skillId) => {
                return {
                    resourceId: resourceId,
                    skillId,
                };
            });

            result = await bulkCreate("RESOURCE_SKILL", resourceSkill);
        }
        return response(false, 201, "Resources tagged successfully", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while tagging resource", {});
    }
};

export const getResourceAvailabilty = async (
    from: number | undefined,
    to: number | undefined,
    keywords: string | null = null,
    loggedUser: SessionUser
): Promise<Response> => {
    try {
        const resources = await ResourceService.getResourceAvailabilty(
            from,
            to,
            keywords,
            loggedUser
        );
        if (!resources) {
            return response(true, 404, "Resources could not be found");
        }

        return response(
            false,
            200,
            "Resources retrieving successfully.",
            resources
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while retrieving resources",
            {}
        );
    }
};

export const getResourceById = async (
    id: string,
    queryOptions: any
): Promise<Response> => {
    try {
        const resource = await ResourceService.getResourceById(
            id,
            queryOptions
        );
        if (!resource) {
            return response(true, 404, "Resource could not be found");
        }

        return response(
            false,
            200,
            "Resource retrieving successfully.",
            resource
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while retrieving resource",
            {}
        );
    }
};

export const bulkInsert = async (
    records: Array<{
        name: string;
        division: string;
        level: string;
        recruitmentDate: string;
        skils: Array<string>;
    }>
) => {
    const divisionList = await DivisionService.getAllDivision();
    const levelList = await LevelService.getAllLevels();
    const resources = await ResourceService.getAllResourceNames();
    const skillsList = await skillService.getAllSkills();
    const allResources = await findAndCountAll("RESOURCE");

    const errors: Array<string> = [];
    const duplicatsInDb: Array<string> = [];
    const duplicatsInFile: Array<string> = [];
    const resourecData: Array<{
        resource: {};
        skillIds: Array<string>;
    }> = [];

    let count = allResources.count + 1;

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const hasResource = resources.filter(
            (rec: any) => rec.name.toLowerCase() === row.name.toLowerCase()
        ).length;
        const div = divisionList.find(
            (division: any) => division.divisionName?.trim() === row.division?.trim()
        );
        const level = levelList.find(
            (level: any) => level.shortName === row.level
        );
        const isDateInFormat = moment(
            row.recruitmentDate,
            "YYYY/MM/DD",
            true
        ).isValid();

        const duplicatRow = records?.findIndex(
            (rec) => rec.name.toLowerCase() === row.name.toLowerCase()
        );

        const newSkills = row.skils?.filter((skillName) => {
            return !skillsList.filter(
                (skill: any) => skill.skillName === skillName
            ).length;
        });

        if (hasResource) {
            duplicatsInDb.push(row.name);
        }

        if (duplicatRow != -1 && duplicatRow != i) {
            duplicatsInFile.push(
                `Row no ${i + 1} resource name '${
                    row.name
                }' is already exist in row no ${duplicatRow + 1}.`
            );
        }

        if (!div)
            errors.push(
                `CSV file row no ${
                    i + 1
                } - Invalid division name. Couldn't identify the entered division or no division was entered.`
            );

        if (!level)
            errors.push(
                `CSV file row no ${
                    i + 1
                } - Invalid level name. Couldn't identify the entered level or no level was entered.`
            );

        if (!isDateInFormat)
            errors.push(
                `CSV file row no ${
                    i + 1
                } - Invalid date format. Please check the entered date format.`
            );

        if (newSkills?.length) {
            errors.push(
                `CSV file row no ${
                    i + 1
                } - Invalid skill name. Could't find any skill IDs for ${newSkills?.join(
                    ", "
                )}.`
            );
        }

        if (
            !hasResource &&
            div &&
            level &&
            isDateInFormat &&
            newSkills?.length === 0 &&
            !(duplicatRow != -1 && duplicatRow != i)
        ) {
            resourecData.push({
                resource: {
                    employee_code: `CM${count.toString().padStart(5, "0")}`,
                    name: row.name,
                    divisionId: div?.divisionId,
                    levelId: level?.id,
                    recruitementDate: moment(
                        row.recruitmentDate,
                        "YYYY/MM/DD"
                    ).unix(),
                    isNewResource: true,
                    location: " ",
                },
                skillIds: skillsList
                    .filter((skill: { skillName: string; id: string }) => {
                        return !!row.skils.filter(
                            (skillName) => skillName == skill.skillName
                        ).length;
                    })
                    .map(
                        (filterSkill: { skillName: string; id: string }) =>
                            filterSkill.id
                    ),
            });
        }
        count++;
    }

    try {
        if (resourecData?.length) {
            for (const data of resourecData) {
                const newResource = await create("RESOURCE", data.resource);
                const skillData = data.skillIds.map((skillId) => ({
                    resourceId: newResource.id,
                    skillId,
                }));
                await bulkCreate("RESOURCE_SKILL", skillData);
            }
        }
    } catch (error) {
        console.log("ERROR: >>>>> ", error);
    }
    if (
        errors.length > 0 ||
        duplicatsInDb.length > 0 ||
        duplicatsInFile.length > 0
    ) {
        if (duplicatsInDb.length > 1) {
            return response(true, 400, "Duplicate Resources in Database", {
                validationErrors: errors,
                duplicatsInDb,
                duplicatsInFile,
                hasErrors: true,
                addedResourceCount: resourecData?.length,
            });
        } else if (duplicatsInDb.length === 1) {
            return response(true, 400, "Duplicate Resource in Database", {
                validationErrors: errors,
                duplicatsInDb,
                duplicatsInFile,
                hasErrors: true,
                addedResourceCount: resourecData?.length,
            });
        } else {
            return response(true, 400, "Invalid data in CSV file", {
                validationErrors: errors,
                duplicatsInDb,
                duplicatsInFile,
                hasErrors: true,
                addedResourceCount: resourecData?.length,
            });
        }
    }

    if (resourecData?.length == 0) {
        return response(
            true,
            422,
            "0 records were added, Please check if the data are in the correct format"
        );
    }

    return response(
        false,
        200,
        `${resourecData.length} record${
            resourecData.length == 1 ? "" : "s"
        } added successfully`
    );
};

export const validateSaveData = async (data: any): Promise<Response> => {
    try {
        const { field, value, resourceId } = data;
        if (!field || !value) {
            return response(true, 404, "Field and value required", {});
        }
        if (field === "resign") {
            const isAssignedJob = await JobService.resourceAssignedJob(
                resourceId,
                value
            );

            if (isAssignedJob) {
                return response(
                    true,
                    422,
                    "This resource has been assigned to a job"
                );
            }
        } else {
            const isExist: boolean = await resourceValidation.validateResourceDataByField(
                field,
                value,
                resourceId
            );
            if (isExist) {
                return response(false, 200, "Vaildated", {
                    isAlreadyTaken: true,
                });
            }
        }
        return response(false, 200, "Vaildated", { isAlreadyTaken: false });
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while validating resource",
            {}
        );
    }
};

export const resignResource = async (
    loggedUser: any,
    requestData: any
): Promise<Response> => {
    try {
        const { id } = requestData;
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        if (requestData?.actionType === "resigned") {
            const resource = await findOne("RESOURCE", {
                id: id,
                deletedAt: null,
            });

            if (!resource) {
                return response(true, 404, "Resource could not be found");
            }
        }
        const prevResourceData = await ResourceService.getResourceById(id, {});

        const result = await update("RESOURCE", {
            id: requestData?.id,
            isResigned: requestData?.isResigned,
            deletedAt: moment().unix(),
            statusChangedDate: requestData?.statusChangedDate,
            comments: requestData?.comments,
            isReRecruit: requestData?.isReRecruit,
            statusOption: requestData?.statusOption,
        });

        const updated = await ResourceService.getResourceById(id, {});
        const auditLogData = updated?.dataValues;
        new ResourceAuditLog().update({
            prevStateData: prevResourceData?.dataValues,
            nextStateData: auditLogData,
            createdAt: auditLogData.createdAt,
            recordId: id,
            createdBy: auditLogData?.createdBy,
            updatedAt: auditLogData?.updatedAt,
            updatedBy: auditLogData?.updatedBy,
        });

        return response(false, 200, "Resource Resigned Successfully", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while resource resignation");
    }
};
export const activeResource = async (
    loggedUser: any,
    requestData: any
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        const prevResourceData = await ResourceService.getResourceById(
            requestData?.id,
            {}
        );

        const result = await update("RESOURCE", {
            id: requestData?.id,
            isResigned: requestData?.isResigned,
            deletedAt: null,
            statusChangedDate: null,
            comments: null,
            isReRecruit: false,
            statusOption: null,
        });
        const updated = await ResourceService.getResourceById(
            requestData?.id,
            {}
        );
        const auditLogData = updated?.dataValues;
        new ResourceAuditLog().update({
            prevStateData: prevResourceData?.dataValues,
            nextStateData: auditLogData,
            createdAt: auditLogData.createdAt,
            recordId: requestData?.id,
            createdBy: auditLogData?.createdBy,
            updatedAt: auditLogData?.updatedAt,
            updatedBy: auditLogData?.updatedBy,
        });
        return response(false, 200, "Resource Activated Successfully", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while resource resignation");
    }
};
