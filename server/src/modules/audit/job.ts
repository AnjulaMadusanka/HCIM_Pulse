import { create, findAll } from "database";
import { AuditLogDto } from "./audit.dto";
import { Op } from "sequelize";
import { getDatabaseModel } from "database/store";

class JobAuditLog {
    public create = async (data: AuditLogDto): Promise<any> => {
        try {
            let saveData: any = {};
            saveData = {
                model: "JOB",
                recordId: data?.recordId,
                action: "CREATE",
                previouseState: JSON.stringify(data?.prevStateData),
                nextState: JSON.stringify(data?.nextStateData),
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
            saveData = {
                model: "JOB",
                recordId: data?.recordId,
                action: "UPDATE",
                previouseState: JSON.stringify(data?.prevStateData),
                nextState: JSON.stringify(data?.nextStateData),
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
    public get = async (dateRange: any): Promise<any> => {
        try {
            const where = {
                model: { [Op.eq]: "JOB" },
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
export default JobAuditLog;
