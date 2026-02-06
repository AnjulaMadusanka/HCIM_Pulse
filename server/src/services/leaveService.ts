import { KeyValueObject } from "common";
import { CreateLeaveDto, UpdateLeaveDto } from "../modules/leave/leave.dto";
import {
    create,
    update,
    deleteById,
    findAndCountAll,
    findAll,
    getById,
} from "database";
import { literal, Op } from "sequelize";
import { getDatabaseModel } from "database/store";
import { SessionUser } from "modules/auth/auth.dto";

class LeaveService {
    /**
     * Create leaves
     * @param data : {
     *       resourceId string
     *       startDate number
     *       endDate number
     *       description string
     * }
     * @returns object
     */
    async createLeave(data: CreateLeaveDto, loggedUser: SessionUser) {
        try {
            const result: KeyValueObject = await create("LEAVE", {
                resourceId: data.resourceId,
                startDate: data.startDate,
                endDate: data.endDate,
                description: data.description,
                createdBy: loggedUser?.id,
            });

            const created = await this.getLeaveById(result.id);

            return {
                ...created,
            };
        } catch (error) {
            console.log("LeaveService ERROR: ", error);
            throw new Error("Error occured while creating a new leave.");
        }
    }

    /**
     * update leave
     * @param data {
     *       id: string
     *       resourceId string
     *       startDate number
     *       endDate number
     *       description string
     * }
     */
    async updateLeaveById(data: UpdateLeaveDto, loggedUser: SessionUser) {
        try {
            const result: KeyValueObject = await update("LEAVE", {
                id: data.id,
                resourceId: data.resourceId,
                startDate: data.startDate,
                endDate: data.endDate,
                description: data.description,
                updatedBy: loggedUser?.id,
            });
            return {
                ...result,
                totalDays: (result.endDate - result.startDate + 1) / 86400,
            };
        } catch (error) {
            console.log("LeaveService ERROR: ", error);
            throw new Error("Error occured while updating leave.");
        }
    }

    /**
     * get specific leave
     * @param id string
     */
    async getLeaveById(id: string) {
        try {
            const options = {
                attributes: [
                    "id",
                    "startDate",
                    "endDate",
                    "description",
                    "resourceId",
                    [
                        literal(
                            "(COALESCE(end_date, 0) - COALESCE(start_date, 0)+1) /86400"
                        ),
                        "totalDays",
                    ],
                ],
                include: [
                    {
                        model: getDatabaseModel("RESOURCE"),
                        as: "resource",
                        attributes: ["id", "name", "divisionId", "levelId"],
                        include: [
                            {
                                model: getDatabaseModel("DIVISION"),
                                as: "division",
                                attributes: ["id", "name"],
                            },
                            {
                                model: getDatabaseModel("LEVEL"),
                                as: "level",
                                attributes: ["id", "name", "shortName"],
                            },
                        ],
                    },
                ],
            };
            const result: KeyValueObject = await getById("LEAVE", id, options);
            return result;
        } catch (error) {
            console.log("LeaveService ERROR: ", error);
            throw new Error("Error occured while geting leave.");
        }
    }

    /**
     * delete leave
     * @param id string
     */
    async deleteLeaveById(id: string) {
        try {
            const result: KeyValueObject = await deleteById("LEAVE", id);
            return result;
        } catch (error) {
            console.log("LeaveService ERROR: ", error);
            throw new Error("Error occured while deleting leave.");
        }
    }

    /**
     * get all leaves and Search leave by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    /**
     * get all leaves and Search leave by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    async getAllLeaves(
        queryOptions: KeyValueObject,
        sort: KeyValueObject,
        limit: number,
        offset: number,
        pagination: boolean = false
    ) {
        try {
            const { from, to, resourceIds, currentDate } = queryOptions;
            let order = [["startDate", "DESC"]];

            if (sort?.startDate) {
                order =
                    sort?.startDate === "ascend"
                        ? [["startDate", "ASC"]]
                        : [["startDate", "DESC"]];
            }

            if (sort?.endDate) {
                order =
                    sort?.endDate === "ascend"
                        ? [["endDate", "ASC"]]
                        : [["endDate", "DESC"]];
            }

            let where: any = { deletedAt: { [Op.eq]: null } };
            let resourceWhere: any = { deletedAt: { [Op.eq]: null } };

            if (from && to) {
                where = {
                    ...where,
                    [Op.or]: {
                        startDate: {
                            [Op.between]: [from, to],
                        },
                        endDate: {
                            [Op.between]: [from, to],
                        },
                    },
                };
            }

            if( from && to && currentDate) {
                where = {
                    ...where,
                    [Op.or]: {
                        startDate: {
                            [Op.between]: [from, to],
                        },
                        endDate: {
                            [Op.between]: [from, to],
                        },
                    },
                    endDate: {[Op.gte]: currentDate}
                }
            }

            if (resourceIds?.length) {
                resourceWhere = {
                    ...resourceWhere,
                    id: resourceIds,
                };
            }

            let options: any = {
                order,
                attributes: [
                    "id",
                    "startDate",
                    "endDate",
                    "description",
                    "resourceId",
                    [
                        literal(
                            "(COALESCE(end_date, 0) - COALESCE(start_date, 0)+1) /86400"
                        ),
                        "totalDays",
                    ],
                ],
                include: [
                    {
                        model: getDatabaseModel("RESOURCE"),
                        as: "resource",
                        attributes: ["id", "name", "divisionId", "levelId"],
                        where: resourceWhere,
                        include: [
                            {
                                model: getDatabaseModel("DIVISION"),
                                as: "division",
                                attributes: ["id", "name"],
                            },
                            {
                                model: getDatabaseModel("LEVEL"),
                                as: "level",
                                attributes: ["id", "name", "shortName"],
                            },
                        ],
                    },
                ],
            };

            if (!pagination) {
                const leaves: any = await findAll("LEAVE", where, options);
                return leaves;
            }

            if (limit && offset) {
                options = {
                    ...options,
                    offset: offset,
                    limit: limit,
                };
            }

            const leaves: any = await findAndCountAll("LEAVE", where, options);

            const result = {
                count: leaves.count,
                list: leaves.rows,
            };

            return result;
        } catch (error) {
            console.log("LeaveService ERROR: ", error);
            throw new Error("Error occured while searching  leave.");
        }
    }

    // /**
    //  * fetch resource leaves
    //  * @param
    //  */
    // async getResourceLeaves(from: number, to: number) {
    //     try {
    //         console.log(from, to);

    //         let where: any = { deletedAt: { [Op.eq]: null } };
    //         let leaveWhere: any = { deletedAt: { [Op.eq]: null } };

    //         if (from && to) {
    //             leaveWhere = {
    //                 ...leaveWhere,
    //                 [Op.or]: {
    //                     startDate: {
    //                         [Op.between]: [from, to],
    //                     },
    //                     endDate: {
    //                         [Op.between]: [from, to],
    //                     },
    //                 },
    //             };
    //         }

    //         let options: any = {
    //             raw: false,
    //             attributes: ["id", "name", "divisionId", "levelId"],
    //             include: [
    //                 {
    //                     model: getDatabaseModel("DIVISION"),
    //                     as: "division",
    //                     attributes: ["id", "name"],
    //                 },
    //                 {
    //                     model: getDatabaseModel("LEVEL"),
    //                     as: "level",
    //                     attributes: ["id", "name", "shortName"],
    //                 },
    //                 {
    //                     model: getDatabaseModel("LEAVE"),
    //                     as: "leaves",
    //                     attributes: [
    //                         "id",
    //                         "startDate",
    //                         "endDate",
    //                         "description",
    //                     ],
    //                     where: leaveWhere,
    //                 },
    //             ],
    //         };

    //         const result: any = await findAll("RESOURCE", where, options);

    //         return result;
    //     } catch (error) {
    //         console.log("JobService ERROR: ", error);
    //         throw new Error("Error occured while searching leaves.");
    //     }
    // }
}

export default new LeaveService();
