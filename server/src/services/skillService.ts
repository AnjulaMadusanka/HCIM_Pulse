import { KeyValueObject } from "common";
import { SkillCreateDto, UpdateSkillDto } from "modules/skill/skill.dto";
import { create, rawQuery, update } from "database";
import { QueryTypes } from "sequelize";
import moment from "moment";
import { isEmpty } from "lodash"

class SkillService {
    /**
     * Create Skill
     * @param data: SkillCreateDto
     */
    async createSkill(data: SkillCreateDto) {
        try {
            const result: KeyValueObject = await create("SKILL", {
                name: data.skillName,
            });
            return result;
        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error("Error occured while creating a new skill.");
        }
    };

    /**
     * get all skills and search skills by keyword (skill name)
     * @param queryOptions: KeyValueObject
     */
    async getAllSkills(queryOptions?: KeyValueObject) {
        try {
            if (queryOptions?.type === "skillList") {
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

                let ORDER_BY: any = "name ASC"
                if (sort?.skillName && sort?.skillName === "descend") {
                    ORDER_BY = "name DESC"
                }

                const skillSql =
                    `SELECT
                        id AS id, name AS skillName, created_at AS createdAt, updated_at AS updatedAt
                    FROM
                        skill
                    WHERE
                        skill.deleted_at IS NULL AND
                        LOWER(CONCAT(name))
                    LIKE
                        LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}
                    LIMIT :limit
                    OFFSET :offset`;
            
                const totalSkillSql =
                    `SELECT
                        id AS id, name AS skillName, created_at AS createdAt, updated_at AS updatedAt
                    FROM
                        skill
                    WHERE
                        skill.deleted_at IS NULL AND
                        LOWER(CONCAT(name))
                    LIKE
                        LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}`;

                const skills = await rawQuery(skillSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "SKILL",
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
                const totalSkills = await rawQuery(totalSkillSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "SKILL",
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
                    result: skills,
                    count: totalSkills?.length
                }
                return result;

            }
            else {
                const sql =
                    `SELECT
                        id AS id, name AS skillName
                    FROM
                        skill
                    WHERE 
                        skill.deleted_at IS NULL
                    ORDER BY
                        name ASC`;
                const result = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "SKILL",
                    type: QueryTypes.SELECT,
                });
                return result;
            }
        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error("Error occured while retrieving all skills.");
        }
    };
    /**
     * delete skill by id
     * @param id: string
     */
    async deleteSkillById(id: string, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("SKILL", {
                id,
                deletedAt: moment().unix(),
                deletedBy: loggedUser.id,
            });
            return result;
        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error("Error occured while deleting skill.");
        }
    };

    /**
     * update skill by id
     * @param data: UpdateSkillDto
     */
    async updateSkillById(data: UpdateSkillDto) {
        try {
            const result: KeyValueObject = await update('SKILL', {
                id: data.skillId,
                name: data.skillName
            });
            return result;
        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error("Error occured while updating skill.");
        }
    };

    /**
     * Number of resources under each skill that has not been assigned to a job
     * @param resourceIds: string[]
     */
    async getAvailableResourceSkills(resourceIds: string[]) {
        try {
            const sql =
                `SELECT
                    s.id AS skillId, s.name AS skillName, COUNT( DISTINCT r.id) AS availableResourceCount
                FROM
                    skill s
                LEFT JOIN resource_skill rs
                    ON s.id = rs.skill_id
                LEFT JOIN resource r 
                    ON rs.resource_id = r.id
                WHERE
                    rs.deleted_at IS NULL 
                    AND rs.resource_id IN (:resourceIds)
                    AND s.deleted_at IS NULL
                    AND r.deleted_at IS NULL
                GROUP BY s.id`;


                const result = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "SKILL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        resourceIds: !isEmpty(resourceIds) ? resourceIds : [''] 
                    },
                });

                return result;

        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error("Error occured while retrieving available resources skills.");
        }
    };
    /**
     * get currently availble level resource data
     * @param resourceIds: string[]
     * @param skillId : string
     */
     async getAvailableResDataById(resourceIds: string[]) {
        try {
            const sql = 
                `SELECT 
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
                    AND r.id IN (:resourceIds)
                    AND r.deleted_at IS NULL
                    AND l.deleted_at IS NULL
                ORDER BY j.start_date ASC`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: !isEmpty(resourceIds) ? resourceIds : [''],
                }
            });

            return result;
        } catch (error) {
            console.log("SKilllService ERROR: ", error);
            throw new Error(
                "Error occured while geting available skill resources data by id."
            );
        }
    };

    async getjobUnAssignedResourceBySkillId(skillId: string) {
        try {
            const sql =
                `SELECT 
                    r.id, r.name, l.short_name AS levelName 
                FROM 
                    resource r 
                LEFT JOIN level l ON r.level_id = l.id
                LEFT JOIN resource_skill rs ON r.id  = rs.resource_id 
                LEFT JOIN skill s ON rs.skill_id = s.id 
                WHERE r.id NOT IN (
                    SELECT jr.resource_id 
                    FROM  job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id  
                    WHERE j.deleted_at IS NULL 
                    AND jr.is_assigned = 1)
                AND s.id =:skillId
                AND s.deleted_at IS NULL
                AND r.deleted_at IS NULL;`;

            const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "RESOURCES",
                    type: QueryTypes.SELECT,
                    replacements: {
                        skillId: skillId
                    }
                });
            const result = resources.map((resource: any) => { 
                return {
                    id: resource.id,
                    name: resource.name,
                    startData: 0,
                    levelName: resource.levelName
                }
            })
            return result
        } catch (error) {
            console.log("SKilllService ERROR: ", error);
            throw new Error(
                "Error occured while geting job unassigned skill resources data"
            );
        }
    }
    async getJobAssignedSkillAvailableResIds(currentData: number, skillId: string) {
        try {
            const sql =
                `SELECT r.id
                FROM resource r 
                LEFT JOIN resource_skill rs ON r.id = rs.resource_id
                LEFT JOIN skill s ON rs.skill_id = s.id
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} NOT BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND s.id =:skillId
                AND s.deleted_at IS NULL
                AND r.deleted_at IS NULL;`;
            
            const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "RESOURCE",
                    type: QueryTypes.SELECT,
                    replacements: {
                        skillId: skillId,
                    },
                });
            const result =  resources.map((resource: any) => {return resource.id})
            return result
        } catch (error) {
            console.log("SkillService ERROR: ", error);
            throw new Error(
                "Error occured while geting available skill resources ids."
            );
        }
    }

    async getJobAssignedSkillUnAvailableResIds(currentData: number, skillId: string) {
        try {
            const sql =
                `SELECT r.id
                FROM resource r 
                LEFT JOIN resource_skill rs ON r.id = rs.resource_id
                LEFT JOIN skill s ON rs.skill_id = s.id
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND s.id =:skillId;`;
            
            const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "RESOURCE",
                    type: QueryTypes.SELECT,
                    replacements: {
                        skillId: skillId,
                    },
                });
            const result =  resources.map((resource: any) => {return resource.id})
            return result
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting Unavailable skill resources ids."
            );
        }
    }
}
export default new SkillService();
