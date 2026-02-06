import { Response, response } from "helpers/apiResponse";
import { SkillCreateDto, UpdateSkillDto } from "./skill.dto";
import { logMessage } from "util/Logger";
import SkillSerivice from "services/skillService";
import { skillValidation } from "validators";
import { isEmpty } from "lodash";
import { KeyValueObject } from "common";
import { findOne } from "database";
import JobService from "services/jobService";
import { SessionUser } from "modules/auth/auth.dto";

export const createSkill = async (
    skillData: SkillCreateDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const validationResult: Response = await skillValidation.validateSkillData(
            skillData
        );
        if (validationResult.error) {
            return validationResult;
        }

        const result = await SkillSerivice.createSkill(skillData);
        if (isEmpty(result)) {
            return response(true, 500, "Error occured while adding new skill");
        }
        return response(false, 201, "Skill Inserted Successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while adding new skill");
    }
};

export const getAllSkills = async (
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
            return response(true, 404, "User could not be found");
        }
        const skills = await SkillSerivice.getAllSkills(queryOptions);

        if (!skills) {
            return response(true, 404, "Skills could not be found");
        }

        return response(false, 200, "Skills Retrieved Successfully", skills);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while retrieving skills");
    }
};

export const deleteSkillById = async (
    skillId: string,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const skill = await findOne("SKILL", {
            id: skillId,
        });

        if (!skill) {
            return response(true, 404, "Skill could not be found");
        }

        const assignedSkillInResource = await findOne("RESOURCE_SKILL", {
            skill_id: skillId,
            deletedAt: null,
        });
        if (assignedSkillInResource) {
            return response(true, 422, "This skill has related resources");
        }
        const assignedSkillInJobs = await JobService.getSkillAssignedJobs(skillId);


        if (!isEmpty(assignedSkillInJobs)) {
            return response(true, 422, "This skill has related jobs");
        }


        const result = await SkillSerivice.deleteSkillById(skillId, loggedUser);

        if (!result) {
            return response(true, 500, "Error occured while deleting skill");
        }

        return response(false, 200, "Skill deleted successfully");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while deleting skill");
    }
};

export const updateSkillById = async (
    requestData: UpdateSkillDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const skill = await findOne("SKILL", {
            id: requestData.skillId,
        });

        if (!skill) {
            return response(true, 404, "Skill Could not be found.");
        }

        const validationResult: Response = await skillValidation.validateSkillData(
            requestData
        );

        if (validationResult.error) {
            return validationResult;
        }

        const updatedSkill = await SkillSerivice.updateSkillById(requestData);

        if (!updatedSkill) {
            return response(true, 500, "Error occured while upating skill");
        }

        return response(false, 200, "Skill Updated Successfully", updatedSkill);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while upating skill");
    }
};

export const getAvailableResDataBySkillId = async (
    _loggedUser: SessionUser,
    skillId: string,
    currentDate: number
): Promise<Response> => {
    try {
        // if (loggedUser && loggedUser.role.name !== "ADMIN") {
        //     return response(true, 403, "Access Denied");
        // }
        const skill = await findOne("SKILL", {
            id: skillId,
        });

        if (!skill) {
            return response(true, 404, "Skill does not exist.");
        }
        //get job unassigned resources data
        const jobUnAssignedResData = await SkillSerivice.getjobUnAssignedResourceBySkillId(
            skillId
        );

        //get job assigned currently available resources ids
        const jobAssignedAvailableResIds = await SkillSerivice.getJobAssignedSkillAvailableResIds(
            currentDate,
            skillId
        );
        //get job assigned currently unavalable resource ids
        const jobAssignedUnAvailableResIds =  await SkillSerivice.getJobAssignedSkillUnAvailableResIds(
            currentDate,
            skillId
        );
        const currentlyAvailableResIds: string[] = [];

        jobAssignedAvailableResIds.map((res: any) => {
            if (!isEmpty(jobAssignedUnAvailableResIds)) {
                if (!jobAssignedUnAvailableResIds.includes(res)) {
                    currentlyAvailableResIds.push(res);
                }
            } else {
                currentlyAvailableResIds.push(res);
            }
        });

        const availableSkillResources: any[] = await SkillSerivice.getAvailableResDataById(
            currentlyAvailableResIds
        );
        const allAvailableResources = [...availableSkillResources, ...jobUnAssignedResData];
       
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

        const groupDupObjBYId = dupeObjs.reduce(
            (arr: any, obj: any) => {
                arr[obj.id] = arr[obj.id] || [];
                arr[obj.id].push(obj);
                return arr;
            },
            {}
        );
        const firstDupObjEle = Object.values(groupDupObjBYId).map((objArr:any) => {
            return objArr[0]
        })
       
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
