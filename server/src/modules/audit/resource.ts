import { create, findAll } from "database";
import { AuditLogDto } from "./audit.dto";
import { Op } from "sequelize";
import { getDatabaseModel } from "database/store";
class ResourceAuditLog {
    public create = async (data: AuditLogDto): Promise<any> => {
        try {
            let saveData: any = {};
            const nextData: any = data?.nextStateData;
            const storeNextStateData = {
                ...nextData,
                division: nextData?.division?.dataValues,
                level: nextData?.level?.dataValues,
                leaves: nextData?.leaves?.dataValues,
                resourceJobs: nextData?.resourceJobs?.dataValues,
                resourceSkills: nextData?.resourceSkills?.map(
                    (resourceSkill: any) => {
                        return resourceSkill?.dataValues?.skill?.dataValues;
                    }
                ),
                employee_type: nextData?.employee_type?.dataValues,
            };
            saveData = {
                model: "RESOURCE",
                recordId: data?.recordId,
                action: "CREATE",
                previouseState: JSON.stringify(data?.prevStateData),
                nextState: JSON.stringify(storeNextStateData),
                createdDate: data?.createdAt,
                createdUser: data?.createdBy,
                updatedDate: data?.updatedAt,
                updatedUser: data?.updatedBy,
            };
            await create("AUDIT", saveData);
        } catch (error) {
            console.log(error);
            throw new Error(error as string);
        }
    };
    public update = async (data: AuditLogDto): Promise<any> => {
        try {
            let saveData: any = {};
            const nextData: any = data?.nextStateData;
            const previousData: any = data?.prevStateData;
            const storeNextStateData = {
                ...nextData,
                division: nextData?.division?.dataValues,
                level: nextData?.level?.dataValues,
                leaves: nextData?.leaves?.dataValues,
                resourceJobs: nextData?.resourceJobs?.dataValues,
                resourceSkills: nextData?.resourceSkills?.map(
                    (resourceSkill: any) => {
                        return resourceSkill?.dataValues?.skill?.dataValues;
                    }
                ),
                employee_type: nextData?.employee_type?.dataValues,
            };
            const storePrevStateData = {
                ...previousData,
                division: previousData?.division?.dataValues,
                level: previousData?.division?.dataValues,
                leaves: previousData?.leaves?.dataValues,
                resourceJobs: previousData?.resourceJobs?.dataValues,
                resourceSkills: previousData?.resourceSkills?.map(
                    (resourceSkill: any) => {
                        return resourceSkill?.dataValues?.skill?.dataValues;
                    }
                ),
                employee_type: previousData?.employee_type?.dataValues,
            };

            saveData = {
                model: "RESOURCE",
                recordId: data?.recordId,
                action: "UPDATE",
                previouseState: JSON.stringify(storePrevStateData),
                nextState: JSON.stringify(storeNextStateData),
                createdDate: data?.createdAt,
                createdUser: data?.createdBy,
                updatedDate: data?.updatedAt,
                updatedUser: data?.updatedBy,
            };
            await create("AUDIT", saveData);
        } catch (error) {
            console.log(error);
            throw new Error(error as string);
        }
    };
    /**
     * get audit log data for a given date range
     */
    public get = async (dateRange: any): Promise<any> => {
        try {
            const where = {
                model: { [Op.eq]: "RESOURCE" },
                createdAt: {
                    [Op.between]: [dateRange?.startDate, dateRange?.endDate],
                },
            };
            const options = {
                include: [
                    {
                        model: getDatabaseModel("USER"),
                        as: "createdUserData",
                        attributes: ["id", "firstName", "lastName"],
                    },
                    {
                        model: getDatabaseModel("USER"),
                        as: "updatedUserData",
                        attributes: ["id", "firstName", "lastName"],
                    },
                ],
                order: [["createdAt", "ASC"]],
            };
            const resourceAuditData = await findAll("AUDIT", where, options);

            return resourceAuditData;
        } catch (error) {
            console.log("AUDIT_Error:", error);
            throw new Error(error as string);
        }
    };
}
export default ResourceAuditLog;
