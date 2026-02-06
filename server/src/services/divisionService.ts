import { rawQuery } from "database";
import { QueryTypes } from "sequelize";
import { isEmpty } from "lodash";

class DivisionService {
    /**
     * get all division name and id
     */
    async getAllDivision() {
        try {
            const sql = 
                `SELECT 
                    d.id AS divisionId,  d.name AS divisionName
                FROM 
                    division d
                WHERE d.deleted_at IS NULL
                ORDER BY d.name ASC`;
            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "DIVISION",
                type: QueryTypes.SELECT,
            });
            return result;
        } catch (error) {
            console.log("DivisionService ERROR: ", error);
            throw new Error("Error occured while getting all divisions.");
        }
    };
    /**
     * get currently availble level resource data
     * @param resourceIds: string[]
     * @param divisionId : string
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
                ORDER BY j.start_date ASC`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "DIVISION",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: !isEmpty(resourceIds) ? resourceIds : [""]
                }
            });

            return result;
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting available division resources data by id."
            );
        }
    };

    async getJobAssignedDivisionAvailableResIds(currentData: number, divisionId: string) {
        try {
            const sql =
                `SELECT r.id
                FROM resource r 
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} NOT BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND r.division_id =:divisionId;`;
            
            const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "LEVEL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        divisionId: divisionId,
                    },
                });
            const result =  resources.map((resource: any) => {return resource.id})
            return result
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting available level resources ids."
            );
        }
    }

    async getJobAssignedDivisionUnAvailableResIds(currentData: number, divisionId: string) {
        try {
            const sql =
                `SELECT r.id
                FROM resource r 
                WHERE r.id IN (
                    SELECT jr.resource_id 
                    FROM job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id 
                    WHERE j.deleted_at IS NULL 
                    AND ${currentData} BETWEEN j.start_date  AND j.end_date 
                    AND jr.is_assigned = 1)
                AND r.division_id =:divisionId;`;
            
            const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "LEVEL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        divisionId: divisionId,
                    },
                });
            const result =  resources.map((resource: any) => {return resource.id})
            return result
        } catch (error) {
            console.log("LevelService ERROR: ", error);
            throw new Error(
                "Error occured while geting Unavailable level resources ids."
            );
        }
    }
}

export default new DivisionService();
