import { KeyValueObject } from "common";
import { CreateTargetDto, UpdateTargetDto } from "../modules/target/target.dto";
import { create, update, deleteById, rawQuery, getById } from "database";
import { QueryTypes } from "sequelize";
import { pickBy, identity } from "lodash";

class TargetService {
    /**
     * Create targets
     * @param data : {
     *       divisionId string
     *       date number
     *       value number
     * }
     * @returns object
     */
    async createTarget(data: CreateTargetDto) {
        try {
            const result: KeyValueObject = await create("TARGET", {
                divisionId: data.divisionId,
                date: data.date,
                value: data.value,
            });
            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error("Error occured while creating a new target.");
        }
    }

    /**
     * update target
     * @param data {
     *      id: string
     *      divisionId: string
     *      date: string
     *      value number
     * }
     */
    async updateTargetById(data: UpdateTargetDto) {
        try {
            const updateData = pickBy(data, identity);
            const result: KeyValueObject = await update("TARGET", updateData);
            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error("Error occured while updating target.");
        }
    }

    /**
     * delete target
     * @param id string
     */
    async deleteTargetById(id: string) {
        try {
            const result: KeyValueObject = await deleteById("TARGET", id);
            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error("Error occured while deleting target.");
        }
    }

    /**
     * get specific target
     * @param id string
     */
    async getTargetById(id: string) {
        try {
            const result: KeyValueObject = await getById("TARGET", id);
            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error("Error occured while geting target.");
        }
    }

    /**
     * get all targets and Search target by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    async getAllTargets(queryOptions: KeyValueObject) {
        try {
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

            let ORDER_BY: any = "d.name ASC";

            if (sort?.divisionName && sort?.divisionName === "descend") {
                ORDER_BY = "d.name DESC";
            }

            let where: any = "t.id IS NOT NULL AND t.deleted_at IS NULL";
            let filterStatus;

            const sqlCountQuery = `SELECT
                        t.id AS id,
                        t.division_id AS divisionId,
                        t.date AS date,
                        t.value AS value,
                        d.id AS 'division.id',
                        d.name AS 'division.name'
                    FROM
                        target t
                    LEFT JOIN division d
                    ON t.division_id = d.id
                    WHERE
                        ${where}
                    AND LOWER(CONCAT(d.name, t.value, DATE_FORMAT(FROM_UNIXTIME(t.date), '%m/%d/%Y %M')))
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
                    ;`;

            const totalTargets = await rawQuery(sqlCountQuery, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "TARGET",
                type: QueryTypes.SELECT,
                replacements: {
                    searchQuery: param?.keywords
                        ? `%${param.keywords
                              ?.replace(/-|\s/g, "")
                              .toLocaleLowerCase()}%`
                        : `% %`,
                    filterStatus,
                },
            });

            const sqlQuery = `SELECT
                        t.id AS id,
                        t.division_id AS divisionId,
                        t.date AS date,
                        t.value AS value,
                        d.id AS 'division.id',
                        d.name AS 'division.name'
                    FROM
                        target t
                    LEFT JOIN division d
                    ON t.division_id = d.id
                    WHERE ${where} 
                    AND  LOWER(CONCAT(d.name, t.value, DATE_FORMAT(FROM_UNIXTIME(t.date), '%m/%d/%Y %M')))
                    LIKE LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}
                    LIMIT :limit OFFSET :offset;`;

            const targets = await rawQuery(sqlQuery, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "TARGET",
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
                totalTargets: totalTargets?.length,
                result: targets,
            };

            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error("Error occured while searching  target.");
        }
    }

    /**
     * get sum of monthly target values
     */
    async getMonthlyTotalTraget() {
        try {
            const sql = `SELECT 
                    t.date, t.value AS value
                FROM
                    target t;`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "TARGET",
                type: QueryTypes.SELECT,
            });
            return result;
        } catch (error) {
            console.log("TargetService ERROR: ", error);
            throw new Error(
                "Error occured while retrieving monthly total target"
            );
        }
    }
}

export default new TargetService();
