import { KeyValueObject } from "common";
import { CreateStatusDto, UpdateStatusDto } from "../modules/status/status.dto";
import { create, update, rawQuery, getById } from "database";
import { QueryTypes } from "sequelize";
import moment from "moment";

class StatusService {
    /**
     * Create status
     * @param data : {
     *       name string
     *       colorCode string
     *       description string
     * }
     * @returns object
     */
    async createStatus(data: CreateStatusDto) {
        try {
            const result: KeyValueObject = await create("STATUS", {
                name: data.name,
                colorCode: data.colorCode,
                description: data.description,
            });
            return result;
        } catch (error) {
            console.log("StatusService ERROR: ", error);
            throw new Error("Error occured while creating a new status.");
        }
    }

    /**
     * update status
     * @param data {
     *      id: string
     *      name: string
     *      colorCode number
     *      description string
     * }
     */
    async updateStatusById(data: UpdateStatusDto) {
        try {
            const result: KeyValueObject = await update("STATUS", {
                id: data.id,
                name: data.name,
                colorCode: data.colorCode,
                description: data.description,
            });
            return result;
        } catch (error) {
            console.log("StatusService ERROR: ", error);
            throw new Error("Error occured while updating status.");
        }
    }

    /**
     * delete status
     * @param id string
     */
    async deleteStatusById(id: string, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("STATUS", {
                id,
                deletedAt: moment().unix(),
                deletedBy: loggedUser.id,
            });
            return result;
        } catch (error) {
            console.log("StatusService ERROR: ", error);
            throw new Error("Error occured while deleting status.");
        }
    }

    /**
     * get specific status
     * @param id string
     */
    async getStatusById(id: string) {
        try {
            const result: KeyValueObject = await getById("STATUS", id);
            return result;
        } catch (error) {
            console.log("StatusService ERROR: ", error);
            throw new Error("Error occured while geting status.");
        }
    }

    /**
     * get all status  and Search status by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    async getAllStatus(queryOptions: KeyValueObject) {
        try {
            if (queryOptions.type === "statusList") {
                const param: any = queryOptions?.params
                    ? JSON.parse(queryOptions?.params)
                    : null;
                const sort: any = queryOptions?.sort
                    ? JSON.parse(queryOptions?.sort)
                    : null;
                // const filter: any = queryOptions?.filter
                //     ? JSON.parse(queryOptions?.filter)
                //     : null;

                const currentPage = param?.current - 1;

                const limit = param?.pageSize;

                const offset =
                    param?.current !== 1 ? param?.pageSize * currentPage : 0;

                let ORDER_BY: any = "name ASC";

                if (sort?.name && sort?.name === "descend") {
                    ORDER_BY = "name DESC";
                }

                let where: any =
                    "status.id IS NOT NULL AND status.deleted_at IS NULL";
                let filterStatus;

                const countQuery = `SELECT
                    *
                FROM
                    status
                WHERE
                    ${where}
                AND LOWER(name)
                LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
         ;`;

                const totalStatus = await rawQuery(countQuery, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "STATUS",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                        filterStatus,
                    },
                });

                const query = `SELECT
                        *
                    FROM
                        status
                    WHERE ${where} 
                    AND  LOWER(name)
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}
                        LIMIT :limit OFFSET :offset
                ;`;

                const statusList = await rawQuery(query, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "STATUS",
                    type: QueryTypes.SELECT,

                    replacements: {
                        offset: offset || 0,
                        limit: limit || 10,
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,

                        filterStatus,
                    },
                });

                const result = {
                    totalStatus: totalStatus?.length,
                    result: statusList,
                };

                return result;
            } else {
                const param: any = queryOptions?.params
                ? JSON.parse(queryOptions?.params)
                : null;
                let ORDER_BY: any = "name ASC";
                let where: any = "status.id IS NOT NULL AND status.deleted_at IS NULL";

                const countQuery = `SELECT
                    *
                FROM 
                    status
                WHERE ${where}
                AND LOWER(name)
                LIKE LOWER(REPLACE(:searchQuery, " ", "%"));`;

                const totalStatus = await rawQuery(countQuery, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "STATUS",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                    },
                });

                const query = `SELECT
                        *
                    FROM
                        status
                    WHERE ${where} 
                    AND  LOWER(name)
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY};`;

                const statusList = await rawQuery(query, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "STATUS",
                    type: QueryTypes.SELECT,

                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                    },
                });

                const result = {
                    totalStatus: totalStatus?.length,
                    result: statusList,
                };

                return result;
            }
        } catch (error) {
            console.log("StatusService ERROR: ", error);
            throw new Error("Error occured while searching status.");
        }
    }
}

export default new StatusService();
