import { KeyValueObject } from "common";
import { LevelCreateDto, UpdateLevelDto } from "../modules/level/level.dto";
import { create, update, rawQuery, findAll } from "database";
import { QueryTypes, Op } from "sequelize";
import moment from "moment";
import { isEmpty } from "lodash";
import { getDatabaseModel } from "database/store"

class LevelService {
    /**
     * Create levels
     * @param data : {
     *       levelName string
     *       shortName string
     * }
     * @returns object
     */
    async createLevel(data: LevelCreateDto) {
        try {
            const result: KeyValueObject = await create("LEVEL", {
                name: data.levelName,
                shortName: data.shortName,
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error("Error occured while creating a new level.");
        }
    }

    /**
     * update level
     * @param data {
     *      levelId: string
     *      levelName: string
     *      shortName: string
     * }
     */
    async updateLevelById(data: UpdateLevelDto) {
        try {
            const result: KeyValueObject = await update("LEVEL", {
                id: data.levelId,
                name: data.levelName,
                shortName: data.shortName,
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error("Error occured while updating level.");
        }
    }

    /**
     * delete level
     * @param id string
     */
    async deleteLevelById(id: string, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("LEVEL", {
                id,
                deletedAt: moment().unix(),
                deletedBy: loggedUser.id,
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error("Error occured while deleting level.");
        }
    }

    /**
     * get all levels and Search level by kyeword (levelname or shortname)
     * @param queryOptions :KeyValueObject
     */
    async getAllLevels(queryOptions?: KeyValueObject) {
        try {
            if (queryOptions?.type === "levelList") {
                const param: any = queryOptions?.params
                    ? JSON.parse(queryOptions?.params)
                    : null;
                const sort: any = queryOptions?.sort
                    ? JSON.parse(queryOptions?.sort)
                    : null;

                const currentPage = param?.current - 1;

                const limit = param?.pageSize;

                const offset =
                    param?.current !== 1 ? param?.pageSize * currentPage : 0;

                let ORDER_BY: any = "name ASC";

                if (sort?.levelName && sort?.levelName === "descend") {
                    ORDER_BY = "name DESC";
                }
                if (sort?.shortName) {
                    const sorter =
                        sort?.shortName === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = ORDER_BY + ` , short_name ${sorter}`;
                }
                const levelSql = `SELECT
                            id, name AS levelName, short_name AS shortName
                        FROM
                            level
                        WHERE
                            level.deleted_at IS NULL AND
                            LOWER(CONCAT(name, short_name))
                        LIKE
                            LOWER(REPLACE(:searchQuery, " ", "%"))
                        ORDER BY ${ORDER_BY}
                        LIMIT :limit
                        OFFSET :offset`;

                const totalLevelSql = `SELECT
                        id, name AS levelName, short_name AS shortName
                    FROM
                        level
                    WHERE
                        level.deleted_at IS NULL AND
                        LOWER(CONCAT(name, short_name))
                    LIKE
                        LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}`;

                const levels = await rawQuery(levelSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "LEVEL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        offset: offset || 0,
                        limit: limit || 10,
                        searchQuery: param?.searchKeyword
                            ? `%${param.searchKeyword
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                    },
                });
                const totalLevels = await rawQuery(totalLevelSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "LEVEL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.searchKeyword
                            ? `%${param.searchKeyword
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                    },
                });
                const result = {
                    result: levels,
                    count: totalLevels?.length,
                };
                return result;
            } else {
                const sql = `SELECT 
                        id AS id, name AS levelName, short_name as shortName
                    FROM
                        level
                    WHERE
                        level.deleted_at IS NULL
                    ORDER BY
                        name ASC`;
                const result = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "LEVEL",
                    type: QueryTypes.SELECT,
                });
                return result;
            }
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error("Error occured while searching  level.");
        }
    }

    /**
     * get number of resources that have not been assigned to a job under each level
     * @param resourceIds : string[]
     */
    async getAvailableLevelResources(resourceIds: string[]) {
        try {
            const sql = `SELECT 
                    l.id AS levelId , l.short_name AS shortName , 
                    COUNT(r.id) AS availableResourceCount, l.name AS name
                FROM
                    level l
                LEFT JOIN resource r
                    ON l.id = r.level_id
                WHERE
                    r.id IN (:resourceIds)
                    AND l.deleted_at IS NULL
                GROUP BY l.id`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "LEVEL",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: !isEmpty(resourceIds) ? resourceIds : [""],
                },
            });

            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting available levels resources."
            );
        }
    }
    /**
     * get currently availble level resource data
     * @param resourcceIds: string[]
     * @param levelId: string
     */
    async getAvailableResDataById(resourceIds: string[], levelId: string) {
        try {
            const sql = `SELECT 
                    r.id ,r.name, c.name AS clientName , l.short_name AS levelName, 
                    j.start_date AS startDate ,j.end_date AS endDate ,
                    j.return_percentage AS returnPercentage , 
                    s.color_code AS statusColor, s.name AS statusName
                FROM 
                    job j 
                LEFT JOIN job_resource jr ON j.id = jr.job_id 
                LEFT JOIN client c ON j.client_id = c.id 
                LEFT JOIN resource r ON jr.resource_id = r.id 
                LEFT JOIN status s ON j.status_id = s.id 
                LEFT JOIN level l ON r.level_id = l.id 
                WHERE 
                    j.deleted_at IS NULL 
                    AND jr.is_assigned = 1 
                    AND l.id =:levelId
                    AND r.id IN (:resourceIds)                 
                ORDER BY j.start_date ASC`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "LEVEL",
                type: QueryTypes.SELECT,
                replacements: {
                    levelId: levelId,
                    resourceIds: !isEmpty(resourceIds) ? resourceIds : [""],
                },
            });

            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting available level resources data by id."
            );
        }
    }

    /**
     * get NEXT MONTH availble level resource data
     * @param levelId: string (level id)
     */
    async getNextMonthAvailableResDataById(levelId: string) {
        try {
            const where = {
                deletedAt: { [Op.eq]: null },
                levelId: { [Op.eq]: levelId },
            };
            const options = {
                raw: false,
                attributes: ["id", "employee_code", "name"],
                include: [
                    {
                        model: getDatabaseModel("LEVEL"),
                        as: "level",
                        attributes: ["id", "name", "shortName"],
                    },
                    {
                        model: getDatabaseModel("JOB"),
                        as: "jobs",
                        order: [["endDate", "ASC"]],
                        attributes: [
                            "id",
                            "rate",
                            "startDate",
                            "endDate",
                            "returnPercentage",
                            "statusId",
                        ],
                        where: {
                            deletedAt: { [Op.eq]: null },
                        },
                        through: {
                            model: getDatabaseModel("JOB_RESOURCE"),
                            where: { isAssigned: true },
                            as: "jobResource",
                        },
                        include: [
                            {
                                model: getDatabaseModel("STATUS"),
                                as: "status",
                            },
                            {
                                model: getDatabaseModel("CLIENT"),
                                as: "client",
                            },
                        ],
                        required: false,
                    },
                ],
            };
            const resourceList =  await findAll("RESOURCE", where, options)
            const result = resourceList.map((resource: any) => {
                return {
                    id: resource.id,
                    name: resource.name,
                    jobs: resource.jobs,
                    levelName: resource.level.shortName
                }
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting next month available level resources data."
            );
        }
    }

    async getJobAssignedLeveAvailableResIds(
        currentData: number,
        levelId: string
    ) {
        try {
            const sql = `SELECT r.id
                FROM resource r 
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} NOT BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND r.level_id =:levelId
                AND r.deleted_at IS NULL;`;

            const resources = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "LEVEL",
                type: QueryTypes.SELECT,
                replacements: {
                    levelId: levelId,
                },
            });
            const result = resources.map((resource: any) => {
                return resource.id;
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting available level resources ids."
            );
        }
    }

    async getJobAssignedLevelUnAvailableResIds(
        currentData: number,
        levelId: string
    ) {
        try {
            const sql = `SELECT r.id
                FROM resource r 
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND r.level_id =:levelId
                AND r.deleted_at IS NULL;`;

            const resources = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "LEVEL",
                type: QueryTypes.SELECT,
                replacements: {
                    levelId: levelId,
                },
            });
            const result = resources.map((resource: any) => {
                return resource.id;
            });
            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting Unavailable level resources ids."
            );
        }
    }
}

export default new LevelService();
