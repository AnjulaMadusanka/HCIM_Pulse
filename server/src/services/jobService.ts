import { KeyValueObject } from "common";
import { CreateJobDto, UpdateJobDto } from "../modules/job/job.dto";
import {
    create,
    update,
    getById,
    bulkCreate,
    findAll,
    bulkDelete,
    rawQuery,
    findOne,
} from "database";
import { col, fn, QueryTypes, Op } from "sequelize";
import { getDatabaseModel } from "database/store";
import moment from "moment";
import { uniq, isEmpty } from "lodash";

class JobService {
    /**
     * Create job
     * @param data : {
     *       clientId string
     *       accountManagerId string
     *       rate number
     *       startDate number
     *       endDate number
     *       interviewDate number
     *       resourceId string
     *       returnPercentage string
     *       skillIds string[]
     *       jobId string
     * }
     * @returns object
     *
     */
    async createJob(data: CreateJobDto, loggedUser: any) {
        try {
            const { skillIds, resourceId } = data;

            const saveData = {
                clientId: data.clientId,
                accountManagerId: data.accountManagerId,
                rate: data.rate,
                startDate: data.startDate,
                endDate: data.endDate,
                interviewDate: data.interviewDate ? data.interviewDate : null,
                returnPercentage: data?.returnPercentage
                    ? data?.returnPercentage
                    : 0,
                statusId: data.statusId,
                createdBy: loggedUser.id,
                expectedEndDate: data.expectedEndDate
                    ? data.expectedEndDate
                    : null,
                clientContact: data.clientContact ? data.clientContact : null,
                comments: data.comments ? data.comments : null,
                grossProfit: data.grossProfit ? data.grossProfit : null,
                jobLocation: data.jobLocation ? data.jobLocation : null,
                remoteWorking: data.remoteWorking ? data.remoteWorking : null,
                monthlyAllocation: data.monthlyAllocation
                    ? data.monthlyAllocation
                    : 0,
            };

            const result: KeyValueObject = await create("JOB", saveData);

            const jobResourceData = {
                jobId: result.id,
                resourceId,
                assignDate: moment().unix(),
                unassignDate: null,
            };

            const jobResource = await create("JOB_RESOURCE", jobResourceData);

            const skillSaveData = skillIds.map((skillId: string) => {
                return { skillId, jobId: result.id };
            });

            const skillCreated = await bulkCreate("JOB_SKILL", skillSaveData);
            const skillsIdList = skillCreated?.map((jobSkill: any) => {
                return jobSkill?.skillId;
            });

            const skillList = await findAll("SKILL", {
                deletedAt: null,
                id: { [Op.in]: skillsIdList },
            });

            const created = await this.getJobById(result?.id);

            return {
                ...created,
                skills: skillList,
                resourceId,
                jobResource,
                skillCreated,
            };
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while creating a new job.");
        }
    }

    /**
     * update job
     * @param data {
     *       id: string
     *       clientId string
     *       accountManagerId string
     *       rate number
     *       startDate number
     *       endDate number
     *       interviewDate number
     *       resourceId string
     *       returnPercentage string
     *       skillIds ids[]
     *       jobId string
     * }
     */
    async updateJobById(data: UpdateJobDto, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("JOB", {
                ...data,
                updatedBy: loggedUser.id,
            });

            const { skillIds, resourceId } = data;

            if (skillIds) {
                const existingSkills: KeyValueObject = await findAll(
                    "JOB_SKILL",
                    {
                        jobId: data?.id,
                    }
                );

                const existingIds = existingSkills.map(
                    (skill: any) => skill.skillId
                );
                const newSkillIds = skillIds.filter(
                    (id) => !existingIds.includes(id)
                );
                const deletedkillIds = existingIds.filter(
                    (id: string) => !skillIds.includes(id)
                );

                const skillSaveData = newSkillIds.map((skillId: string) => {
                    return { skillId, jobId: result.id };
                });

                await bulkDelete("JOB_SKILL", {
                    skillId: deletedkillIds,
                    jobId: data?.id,
                });
                await bulkCreate("JOB_SKILL", skillSaveData);
            }

            const currentResource = await findOne(
                "JOB_RESOURCE",
                { jobId: result.id },
                { order: [["createdAt", "DESC"]] }
            );

            if (resourceId && !currentResource) {
                const jobResourceData = {
                    jobId: result.id,
                    resourceId,
                    assignDate: moment().unix(),
                    unassignDate: null,
                    isAssigned: true,
                };

                await create("JOB_RESOURCE", jobResourceData);
            } else if (
                resourceId &&
                currentResource?.resourceId !== resourceId
            ) {
                const jobResourceData = {
                    jobId: result.id,
                    resourceId,
                    assignDate: moment().unix(),
                    unassignDate: null,
                    isAssigned: true,
                };

                await create("JOB_RESOURCE", jobResourceData);

                const jobUnassignResourceData = {
                    id: currentResource.id,
                    unassignDate: moment().unix(),
                    isAssigned: false,
                };
                await update("JOB_RESOURCE", jobUnassignResourceData);
            }

            const updated = await this.getJobById(result?.id);
            return updated;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while updating job.");
        }
    }

    /**
     * delete job
     * @param id string
     */
    async deleteJobById(id: string, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("JOB", {
                id,
                deletedAt: moment().unix(),
                deletedBy: loggedUser.id,
            });
            return result;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while deleting job.");
        }
    }

    /**
     * get specific job
     * @param id string
     */
    async getJobById(id: string) {
        try {
            const result: KeyValueObject = await getById("JOB", id, {
                include: [
                    {
                        model: getDatabaseModel("CLIENT"),
                        as: "client",
                    },
                    {
                        model: getDatabaseModel("USER"),
                        as: "accountManager",
                        attributes: [
                            "id",
                            "firstName",
                            "lastName",
                            "email",
                            [
                                fn(
                                    "concat",
                                    col("first_name"),
                                    " ",
                                    col("last_name")
                                ),
                                "name",
                            ],
                        ],
                    },
                    {
                        model: getDatabaseModel("RESOURCE"),
                        as: "resources",
                        order: [["createdAt", "DESC"]],
                        through: {
                            model: getDatabaseModel("JOB_RESOURCE"),
                            where: { isAssigned: true },
                            as: "jobResources",
                        },
                        required: false,
                    },
                    {
                        model: getDatabaseModel("SKILL"),
                        as: "skills",
                    },
                    {
                        model: getDatabaseModel("STATUS"),
                        as: "status",
                    },
                ],
            });

            //current resource
            const jobResource = await findOne("JOB_RESOURCE", {
                isAssigned: true,
                jobId: result.id,
            });

            const jobSkills = await findAll("JOB_SKILL", {
                jobId: result?.id,
                deletedAt: null,
            });

            const skillIds = jobSkills?.map((jobSkill: any) => {
                return jobSkill?.skillId;
            });

            const skillList = await findAll("SKILL", {
                deletedAt: null,
                id: { [Op.in]: skillIds },
            });

            return { ...result, jobResource, skills: skillList };
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while geting job.");
        }
    }

    /**
     * get all job  and Search job by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    async getAllJob(queryOptions: KeyValueObject) {
        try {
            const param: any = queryOptions?.params
                ? JSON.parse(queryOptions?.params)
                : null;
            if (queryOptions?.type === "jobList") {
                const sort: any = queryOptions?.sort
                    ? JSON.parse(queryOptions?.sort)
                    : null;

                const filter: any = queryOptions?.filter
                    ? JSON.parse(queryOptions?.filter)
                    : null;

                const currentPage = param?.current - 1;

                const limit = param?.pageSize;

                const offset =
                    param?.current !== 1 ? param?.pageSize * currentPage : 0;

                let ORDER_BY: any = "createdAt ASC";
                const currentDate = queryOptions?.currentDate;

                if (sort?.createdAt && sort?.createdAt === "descend") {
                    ORDER_BY = "createdAt DESC";
                }

                if (sort?.clientId) {
                    const sorter = sort?.clientId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `clientName ${sorter}`;
                }

                if (sort?.accountManagerId) {
                    const sorter =
                        sort?.accountManagerId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `accountManagerName ${sorter}`;
                }

                if (sort?.rate) {
                    const sorter = sort?.rate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.rate ${sorter}`;
                }

                if (sort?.startDate) {
                    const sorter =
                        sort?.startDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.startDate ${sorter}`;
                }

                if (sort?.endDate) {
                    const sorter = sort?.endDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.endDate ${sorter}`;
                }

                if (sort?.interviewDate) {
                    const sorter =
                        sort?.interviewDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.interviewDate ${sorter}`;
                }

                if (sort?.resourceId) {
                    const sorter =
                        sort?.resourceId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.resourceName ${sorter}`;
                }

                if (sort?.returnPercentage) {
                    const sorter =
                        sort?.returnPercentage === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.returnPercentage ${sorter}`;
                }

                if (sort?.statusId) {
                    const sorter = sort?.statusId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.statusName ${sorter}`;
                }

                if (sort?.expectedEndDate) {
                    const sorter =
                        sort?.expectedEndDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.expectedEndDate ${sorter}`;
                }
                if (sort?.comments) {
                    const sorter = sort?.comments === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.comments ${sorter}`;
                }
                if (sort?.clientContact) {
                    const sorter =
                        sort?.clientContact === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.clientContact ${sorter}`;
                }
                if (sort?.grossProfit) {
                    const sorter =
                        sort?.grossProfit === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.grossProfit ${sorter}`;
                }
                if (sort?.jobLocation) {
                    const sorter =
                        sort?.jobLocation === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.jobLocation ${sorter}`;
                }
                if (sort?.remoteWorking) {
                    const sorter =
                        sort?.remoteWorking === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.remoteWorking ${sorter}`;
                }

                if (sort?.monthlyAllocation) {
                    const sorter =
                        sort?.monthlyAllocation === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `job.monthlyAllocation ${sorter}`;
                }
                let paginationQuery: any;
                if (queryOptions?.action === "export") {
                    paginationQuery = `ORDER BY ${ORDER_BY}`;
                } else {
                    paginationQuery = `
                        ORDER BY ${ORDER_BY}
                        LIMIT ${limit} OFFSET ${offset}`;
                }
                let where: any;
                let filterJob;
                if (param?.filterType === "currentJobs") {
                    where = `id IS NOT NULL AND deletedAt IS NULL AND startDate <= ${currentDate} AND endDate >= ${currentDate}`;
                }
                if (param?.filterType === "futureJobs") {
                    where = `id IS NOT NULL AND deletedAt IS NULL AND startDate > ${currentDate}`;
                }
                if (param?.filterType === "pastJobs") {
                    where = `id IS NOT NULL AND deletedAt IS NULL AND endDate < ${currentDate}`;
                }
                if (param?.filterType === "allJobs") {
                    where = "id IS NOT NULL AND deletedAt IS NULL ";
                }

                //column filtration
                if (filter?.clientName) {
                    where = where.concat(
                        ` AND clientName IN (${filter?.clientName.map(
                            (name: string) => {
                                return `"${name}"`;
                            }
                        )})`
                    );
                }
                if (filter?.accntManager) {
                    where = where.concat(
                        ` AND accountManagerName IN (${filter?.accntManager.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.rate) {
                    where = where.concat(
                        ` AND rate IN (${filter?.rate.map((id: any) => {
                            return `"${id}"`;
                        })})`
                    );
                }
                if (filter?.startDate) {
                    where = where.concat(
                        ` AND startDate IN (${filter?.startDate.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }
                if (filter?.endDate) {
                    where = where.concat(
                        ` AND endDate IN (${filter?.endDate.map((date: any) => {
                            return `"${date}"`;
                        })})`
                    );
                }
                if (filter?.expectedEndDate) {
                    where = where.concat(
                        ` AND expectedEndDate IN (${filter?.expectedEndDate.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }
                if (filter?.interviewDate) {
                    where = where.concat(
                        ` AND interviewDate IN (${filter?.interviewDate.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }
                if (filter?.skills) {
                    let skillFilterQuery: string = "";
                    if (filter?.skills?.length === 1) {
                        skillFilterQuery = `skills LIKE '%${filter?.skills[0]}%'`;
                    } else if (filter?.skills?.length > 1) {
                        const conditionsArray = filter?.skills?.map(
                            (skill: any) => {
                                return `skills LIKE '%${skill}%' AND deletedAt IS NULL`;
                            }
                        );
                        skillFilterQuery = `(${conditionsArray?.join(" OR ")})`;
                    }
                    where = where.concat(` AND `).concat(skillFilterQuery);
                }
                if (filter?.resourceId) {
                    let resourceFilterQuery: string = "";
                    if (filter?.resourceId?.length === 1) {
                        resourceFilterQuery = `resources LIKE '%${filter?.resourceId[0]}%'`;
                    } else if (filter?.resourceId?.length > 1) {
                        const conditionsArray = filter?.resourceId?.map(
                            (resource: any) => {
                                return `resources LIKE '%${resource}%' AND deletedAt IS NULL`;
                            }
                        );
                        resourceFilterQuery = `(${conditionsArray?.join(
                            " OR "
                        )})`;
                    }
                    where = where.concat(` AND `).concat(resourceFilterQuery);
                }
                if (filter?.returnPercentage) {
                    where = where.concat(
                        ` AND returnPercentage IN (${filter?.returnPercentage.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.status) {
                    where = where.concat(
                        ` AND statusName IN (${filter?.status.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.grossProfit) {
                    where = where.concat(
                        ` AND grossProfit IN (${filter?.grossProfit.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.clientContact) {
                    where = where.concat(
                        ` AND clientContact IN (${filter?.clientContact.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.jobLocation) {
                    where = where.concat(
                        ` AND jobLocation IN (${filter?.jobLocation.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.remoteWorking) {
                    where = where.concat(
                        ` AND remoteWorking IN (${filter?.remoteWorking.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.monthlyAllocation) {
                    where = where.concat(
                        ` AND monthlyAllocation IN (${filter?.monthlyAllocation.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }
                if (param?.filterType === "allJobs") {
                    if (
                        filter?.jobStatus?.includes("currentJobs") &&
                        filter?.jobStatus?.length === 1
                    ) {
                        where = where.concat(
                            `AND (id IS NOT NULL AND deletedAt IS NULL AND startDate <= ${currentDate} AND endDate >= ${currentDate})`
                        );
                    } else if (
                        filter?.jobStatus?.includes("pastJobs") &&
                        filter?.jobStatus?.length === 1
                    ) {
                        where = where.concat(
                            `AND (id IS NOT NULL AND deletedAt IS NULL AND endDate < ${currentDate})`
                        );
                    } else if (
                        filter?.jobStatus?.includes("futureJobs") &&
                        filter?.jobStatus?.length === 1
                    ) {
                        where = where.concat(
                            `AND (id IS NOT NULL AND deletedAt IS NULL AND startDate > ${currentDate})`
                        );
                    } else if (
                        filter?.jobStatus?.includes("currentJobs") &&
                        filter?.jobStatus?.includes("pastJobs") &&
                        filter?.jobStatus?.length === 2
                    ) {
                        where = where.concat(
                            `AND ((id IS NOT NULL AND deletedAt IS NULL AND endDate < ${currentDate}) OR 
                                    (id IS NOT NULL AND deletedAt IS NULL AND startDate <= ${currentDate} AND endDate >= ${currentDate}))`
                        );
                    } else if (
                        filter?.jobStatus?.includes("currentJobs") &&
                        filter?.jobStatus?.includes("futureJobs") &&
                        filter?.jobStatus?.length === 2
                    ) {
                        where = where.concat(
                            `AND ((id IS NOT NULL AND deletedAt IS NULL AND startDate > ${currentDate}) OR 
                                    (id IS NOT NULL AND deletedAt IS NULL AND startDate <= ${currentDate} AND endDate >= ${currentDate}))`
                        );
                    } else if (
                        filter?.jobStatus?.includes("pastJobs") &&
                        filter?.jobStatus?.includes("futureJobs") &&
                        filter?.jobStatus?.length === 2
                    ) {
                        where = where.concat(
                            `AND ((id IS NOT NULL AND deletedAt IS NULL AND endDate < ${currentDate}) OR  
                                    (id IS NOT NULL AND deletedAt IS NULL AND startDate > ${currentDate}))`
                        );
                    }
                }

                const countQuery = `SELECT 
                    *
                    FROM (SELECT
                            job.id,
                            job.rate,
                            job.start_date AS startDate,
                            job.end_date AS endDate,
                            job.interview_date AS interviewDate,
                            job.return_percentage AS returnPercentage,
                            job.created_at AS createdAt,
                            job.deleted_at AS deletedAt,
                            job.expected_end_date AS expectedEndDate,
                            job.client_contact AS clientContact,
                            job.comments AS comments,
                            job.gross_profit AS grossProfit,
                            job.job_location AS jobLocation,
                            job.remote_working AS remoteWorking,
                            job.monthly_allocation AS monthlyAllocation,
                            client.name AS clientName,
                            concat(accountManager.first_name,' ', accountManager.last_name) AS accountManagerName,
                            status.name AS statusName,
                            CONCAT("[",GROUP_CONCAT(JSON_OBJECT(
                                'id', skill.id,
                                'name', skill.name
                                )),"]") AS skills,
                            GROUP_CONCAT(skill.name) AS skillNames,
                            CONCAT("[",GROUP_CONCAT(
                                IF( jr.is_assigned = true ,
                                    JSON_OBJECT(
                                    'id', resource.id,
                                    'name', resource.name,
                                    'deletedAt', resource.deleted_at,
                                    'isResigned', resource.is_resigned,
                                    'createdAt', jr.created_at,
                                    'isAssigned', jr.is_assigned
                                    ) , NULL
                                )   
                                ),"]") AS resources,
                            GROUP_CONCAT(IF( jr.is_assigned = true ,resource.name, NULL)) AS resourceName
                        FROM
                            job AS job
                        INNER JOIN client AS client ON 
                            job.client_id = client.id
                        INNER JOIN user AS accountManager ON 
                            job.account_manager_id = accountManager.id
                        INNER JOIN status AS status ON 
                            job.status_id = status.id
                        LEFT JOIN job_skill js ON 
                            js.job_id = job.id
                        LEFT JOIN skill AS skill ON
                            skill.id = js.skill_id
                        LEFT JOIN job_resource jr ON 
                            jr.job_id = job.id
                        LEFT JOIN resource AS resource ON
                            resource.id = jr.resource_id
                        GROUP BY job.id 
                            ) as job
                    WHERE ${where}
                    AND (
                            CAST(job.rate as CHAR) LIKE (REPLACE(:searchQuery, " ", "%"))
                        OR
                            LOWER(skillNames) LIKE (REPLACE(:searchQuery, " ", "%"))
                        OR
                            LOWER(statusName) LIKE (REPLACE(:searchQuery, " ", "%"))
                        OR
                            LOWER(accountManagerName) LIKE (REPLACE(:searchQuery, " ", "%"))
                        OR
                            LOWER(clientName) LIKE (REPLACE(:searchQuery, " ", "%"))
                        OR
                            LOWER(resourceName) LIKE (REPLACE(:searchQuery, " ", "%"))
                        )
                    GROUP by job.id
                    ORDER BY ${ORDER_BY}
                    ;`;

                const totalJob = await rawQuery(countQuery, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "JOB",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                        filterJob,
                    },
                });

                const query = `
                        SELECT 
                        *
                        FROM (SELECT
                                job.id,
                                job.client_id AS clientId,
                                job.account_manager_id AS accountManagerId,
                                job.rate,
                                job.start_date AS startDate,
                                job.end_date AS endDate,
                                job.interview_date AS interviewDate,
                                job.return_percentage AS returnPercentage,
                                job.status_id AS statusId,
                                job.created_at AS createdAt,
                                job.updated_at AS updatedAt,
                                job.deleted_at AS deletedAt,
                                job.created_by AS createdBy,
                                job.updated_by AS updatedBy,
                                job.deleted_by AS deletedBy,
                                job.expected_end_date AS expectedEndDate,
                                job.client_contact AS clientContact,
                                job.comments AS comments,
                                job.gross_profit AS grossProfit,
                                job.job_location AS jobLocation,
                                job.remote_working AS remoteWorking,
                                job.monthly_allocation AS monthlyAllocation,
                                client.id AS 'client.id',
                                client.name AS 'client.name',
                                client.name AS clientName,
                                accountManager.id AS 'accountManager.id',
                                accountManager.first_name AS 'accountManager.firstName',
                                accountManager.last_name AS 'accountManager.lastName',
                                accountManager.email AS 'accountManager.email',
                                concat(accountManager.first_name,' ', accountManager.last_name) AS 'accountManager.name',
                                concat(accountManager.first_name,' ', accountManager.last_name) AS accountManagerName,
                                status.id AS 'status.id',
                                status.name AS 'status.name',
                                status.name AS statusName,
                                status.description AS 'status.description',
                                status.color_code AS 'status.colorCode',
                                CONCAT("[",GROUP_CONCAT(JSON_OBJECT(
                                    'id', skill.id,
                                    'name', skill.name
                                )),"]") AS skills,
                                GROUP_CONCAT(skill.name) AS skillNames,
                                CONCAT("[",GROUP_CONCAT(
                                    IF( jr.is_assigned = true ,
                                        JSON_OBJECT(
                                        'id', resource.id,
                                        'name', resource.name,
                                        'deletedAt', resource.deleted_at,
                                        'isResigned', resource.is_resigned,
                                        'createdAt', jr.created_at,
                                        'isAssigned', jr.is_assigned,
                                        'costPerDay', resource.cost_per_day
                                        ) , NULL
                                    )   
                                    ),"]") AS resources,
                                GROUP_CONCAT(IF( jr.is_assigned = true ,resource.name, NULL)) AS resourceName
                            FROM
                                job AS job
                            INNER JOIN client AS client ON 
                                job.client_id = client.id
                            INNER JOIN user AS accountManager ON 
                                job.account_manager_id = accountManager.id
                            INNER JOIN status AS status ON 
                                job.status_id = status.id
                            LEFT JOIN job_skill js ON 
                                js.job_id = job.id
                            LEFT JOIN skill AS skill ON
                                skill.id = js.skill_id
                            LEFT JOIN job_resource jr ON 
                                jr.job_id = job.id
                            LEFT JOIN resource AS resource ON
                                resource.id = jr.resource_id
                            GROUP BY job.id 
                                ) as job
                        WHERE ${where}
                        AND (
                                CAST(job.rate as CHAR) LIKE (REPLACE(:searchQuery, " ", "%"))
                            OR
                                LOWER(skillNames) LIKE (REPLACE(:searchQuery, " ", "%"))
                            OR
                                LOWER(statusName) LIKE (REPLACE(:searchQuery, " ", "%"))
                            OR
                                LOWER(accountManagerName) LIKE (REPLACE(:searchQuery, " ", "%"))
                            OR
                                LOWER(clientName) LIKE (REPLACE(:searchQuery, " ", "%"))
                            OR
                                LOWER(resourceName) LIKE (REPLACE(:searchQuery, " ", "%"))
                            )
                        GROUP by job.id
                        ${paginationQuery}
                    ;`;

                const jobList = await rawQuery(query, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "JOB",
                    type: QueryTypes.SELECT,
                    replacements: {
                        searchQuery: param?.keywords
                            ? `%${param.keywords
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                        filterJob,
                    },
                });

                const data = {
                    list: jobList,
                    count: totalJob?.length || 0,
                };
                return data;
            } else {
                let where: any = { deletedAt: { [Op.eq]: null } };

                if (param?.keywords) {
                    where = {
                        ...where,
                        [Op.or]: [
                            {
                                rate: {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                            {
                                "$client.name$": {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                            {
                                "$accountManager.first_name$": {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                            {
                                "$accountManager.last_name$": {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                            {
                                "$status.name$": {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                            {
                                "$client.name$": {
                                    [Op.like]: `%${param?.keywords}%`,
                                },
                            },
                        ],
                    };
                }
                let options: any = {
                    raw: false,
                    include: [
                        {
                            model: getDatabaseModel("CLIENT"),
                            as: "client",
                        },
                        {
                            model: getDatabaseModel("USER"),
                            as: "accountManager",
                            attributes: [
                                "id",
                                "firstName",
                                "lastName",
                                "email",
                                [
                                    fn(
                                        "concat",
                                        col("first_name"),
                                        " ",
                                        col("last_name")
                                    ),
                                    "name",
                                ],
                            ],
                        },
                        {
                            model: getDatabaseModel("RESOURCE"),
                            as: "resources",
                            order: [["createdAt", "DESC"]],
                            // attributes: [
                            //     "id",
                            //     "rate",
                            //     "startDate",
                            //     "endDate",
                            //     "interviewDate",
                            //     "returnPercentage",
                            //     "statusId",
                            // ],
                            through: {
                                model: getDatabaseModel("JOB_RESOURCE"),
                                where: { isAssigned: true },
                                as: "jobResources",
                            },
                            required: false,
                        },
                        {
                            model: getDatabaseModel("STATUS"),
                            as: "status",
                        },
                        {
                            model: getDatabaseModel("SKILL"),
                            as: "skills",
                        },
                    ],
                };

                const result: KeyValueObject = await findAll(
                    "JOB",
                    where,
                    options
                );
                return result;
            }
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while searching job.");
        }
    }

    /**
     * get users assigned to jobs in a division
     */
    async getJobAssignedDivisionResources() {
        try {
            const sql = `SELECT  
                    d.id AS divisionId, 
                    COUNT(DISTINCT  jr.resource_id) AS jobAssignedResourceCount 
                FROM 
                    job j 
                LEFT JOIN job_resource jr 
                    ON j.id = jr.job_id 
                LEFT  JOIN resource r  
                    ON jr.resource_id  = r.id 
                LEFT JOIN  division d 
                    ON r.division_id  = d.id 
                WHERE  
                    j.deleted_at IS NULL AND jr.is_assigned = 1 AND r.deleted_at IS NULL
                GROUP BY d.id`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
            });

            return result;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error(
                "Error occured while geting assigned jobs in a division."
            );
        }
    }

    /**
     * get currently available jobs resource ids
     * @param currentData: number
     */
    async getCurrentlyAvailableResources(currentData: number) {
        try {
            const sql = `SELECT 
                    r.id AS id
                FROM 
                    resource r
                LEFT JOIN job_resource jr ON r.id = jr.resource_id 
                WHERE 
                    jr.job_id IN (
                            SELECT 
                                j.id
                            FROM 
                                job j 
                            WHERE ${currentData} NOT BETWEEN j.start_date AND j.end_date 
                            AND j.deleted_at IS NULL )
                    AND jr.is_assigned = 1
                    AND r.deleted_at IS NULL;`;

            const currentlyAvailableResIds = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB_RESOURCE",
                type: QueryTypes.SELECT,
            });
            const result = currentlyAvailableResIds.map((resource: any) => {
                return resource.id;
            });
            return uniq(result);
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error(
                "Error occured while getting available resource ids"
            );
        }
    }
    /**
     * get currently unavailable jobs resource ids
     * @param currentData: number
     */
    async getCurrentlyNotAvailableResources(currentData: number) {
        try {
            const sql = `SELECT 
                    r.id AS id
                FROM 
                    resource r
                LEFT JOIN job_resource jr ON r.id = jr.resource_id 
                WHERE 
                    jr.job_id IN (
                            SELECT 
                                j.id
                            FROM 
                                job j 
                            WHERE ${currentData} BETWEEN j.start_date AND j.end_date 
                            AND j.deleted_at IS NULL )
                    AND jr.is_assigned = 1
                    AND r.deleted_at IS NULL;`;

            const currentlyUnAvailableResIds = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB_RESOURCE",
                type: QueryTypes.SELECT,
            });

            const result = currentlyUnAvailableResIds.map((resource: any) => {
                return resource.id;
            });
            return uniq(result);
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error(
                "Error occured while getting available resource ids"
            );
        }
    }

    /**
     * get job by resource id
     * @param resourceId: string
     */
    async getJobByResourceId(resourceId: string) {
        try {
            const sql = `SELECT 
                    j.id, j.client_id AS clientId,j.start_date AS startDate, j.end_date AS endDate, j.monthly_allocation AS monthlyAllocation
                FROM 
                    job j 
                LEFT JOIN job_resource jr ON j.id = jr.job_id 
                WHERE 
                    jr.resource_id =:resourceId 
                    AND jr.is_assigned = 1 
                    AND j.deleted_at IS NULL;`;
            const jobs = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceId: resourceId,
                },
            });
            return jobs;
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error("Error occured while getting jobs by resource id");
        }
    }

    /**
     * get assigned skill into jobs
     * @param skillId: string
     */
    async getSkillAssignedJobs(skillId: string) {
        try {
            const sql = `SELECT 
                    j.id
                FROM job j 
                LEFT JOIN job_skill js ON j.id = js.job_id 
                LEFT JOIN skill s ON js.skill_id = s.id 
                WHERE j.deleted_at IS NULL 
                    AND s.deleted_at IS NULL 
                    AND s.id =:skillId;`;

            const skillASssignedJobs = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
                replacements: {
                    skillId: !isEmpty(skillId) ? skillId : "",
                },
            });
            return skillASssignedJobs;
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error("Error occured while getting skill assigned jobs");
        }
    }
    /**
     * get all jobs with resource ids
     * @param jobIds: string[]
     */
    async getJobResourceByJobIds(jobIds: string[]) {
        try {
            const sql = `SELECT r.id AS id
                FROM job j
                LEFT JOIN job_resource jr ON j.id = jr.job_id
                LEFT JOIN resource r ON jr.resource_id = r.id
                WHERE
                    j.deleted_at IS NULL
                    AND j.id IN (:jobIds)
                    AND jr.is_assigned = 1
                    AND r.deleted_at IS NULL;`;
            const result: any[] = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
                replacements: {
                    jobIds: !isEmpty(jobIds) ? jobIds : "",
                },
            });

            return uniq(result.map((obj: any) => obj.id));
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error(
                "Error occured while getting all jobs with resources ids"
            );
        }
    }
    /**
     * get location wise resource job data
     * @param resourceIds: string[]
     * @param shore: string
     */
    async getLocationWiseResourceJobData(resourceIds: string[], shore: string) {
        try {
            let where: string = `
            j.deleted_at IS NULL AND
            jr.is_assigned = 1 AND 
            r.id IN(:resourceIds) AND
            r.shore="${shore}"`;

            const sql: string = `SELECT 
                    j.id AS id, jr.resource_id AS resourceId, j.start_date AS startDate, 
                    j.end_date AS endDate, j.rate AS rate, r.shore AS shore
                FROM 
                    job j
                LEFT JOIN job_resource jr ON j.id = jr.job_id
                LEFT JOIN resource r ON jr.resource_id = r.id
                WHERE ${where}`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: !isEmpty(resourceIds) ? resourceIds : "",
                },
            });

            return result;
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error("Error occured while retreving resources job data");
        }
    }

    /**
     * check a resource is assigned to a job
     * @param id: resourceId (string)
     * @param currentDate : curent date timestamp (number)
     */
    async resourceAssignedJob(id: string, currentDate: number) {
        try {
            let where: any = {
                resourceId: id,
                isAssigned: true,
                deletedAt: { [Op.eq]: null },
            };
            let options: any = {
                include: [
                    {
                        model: getDatabaseModel("JOB"),
                        as: "job",
                        where: {
                            deletedAt: { [Op.eq]: null },
                            endDate: { [Op.gt]: currentDate },
                        },
                    },
                ],
            };
            const result = await findOne("JOB_RESOURCE", where, options);
            return result;
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error(
                "Error occured while getting resource assgined jobs"
            );
        }
    }
    /**
     * get revenue data (rate * monthly allocation) for each client
     * @param clientId
     */
    async getJobsData(clientId: string) {
        try {
            let where: any = { deletedAt: { [Op.eq]: null } };
            if (clientId !== "all") {
                where = {
                    ...where,
                    clientId: { [Op.eq]: clientId },
                };
            }
            let options = {
                raw: true,
                attributes: [
                    "id",
                    "clientId",
                    "startDate",
                    "endDate",
                    "rate",
                    "monthlyAllocation",
                ],
                include: [
                    {
                        model: getDatabaseModel("CLIENT"),
                        as: "client",
                        attributes: ["id", "name"],
                    },
                    {
                        model: getDatabaseModel("RESOURCE"),
                        as: "resources",
                        order: [["createdAt", "DESC"]],
                        through: {
                            model: getDatabaseModel("JOB_RESOURCE"),
                            where: { isAssigned: true },
                            as: "jobResources",
                        },
                        required: false,
                    },
                ],
                order: [["endDate", "ASC"]],
            };

            const jobs = await findAll("JOB", where, options);
            return jobs;
        } catch (error) {
            console.log("JobService Error: ", error);
            throw new Error("Error occured while getting client revenue data");
        }
    }
}

export default new JobService();
