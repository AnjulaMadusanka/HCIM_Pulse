import { KeyValueObject } from "common";
import { rawQuery, bulkDelete, update, findAll, findOne } from "database";
import { col, fn, literal, QueryTypes, Transaction } from "sequelize";
import moment from "moment";
import { getDatabaseModel } from "database/store";
import { Op } from "sequelize";
import _ from "lodash";
import { SessionUser } from "modules/auth/auth.dto";

class ResourceService {
    /**
     * get names and ids of resources
     * @returns
     */
    async getAllResourceNames() {
        try {
            const sql =
                "SELECT id, name, email, phone_no AS phoneNo FROM resource where deleted_at is NULL";
            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
            });
            return result;
        } catch (error) {
            console.log("Resource Service Error:", error);
            throw new Error("Error occurd while getting all resources names");
        }
    }

    /**
     * get all resources and search resources by keyword (name, division, level or skill)
     * @param queryOptions: KeyValueObject
     */
    async getAllResources(queryOptions: KeyValueObject) {
        try {
            if (queryOptions?.type === "resourceList") {
                const param: any = queryOptions?.params
                    ? JSON.parse(queryOptions?.params)
                    : null;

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

                let ORDER_BY: any = "resourceName ASC";

                if (sort?.name) {
                    const sorter =
                        sort?.name === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `resourceName ${sorter}`;
                }

                if (sort?.employeeCode) {
                    const sorter =
                        sort?.employeeCode === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `employeeCode ${sorter}`;
                }

                if (sort?.employeeTypeId) {
                    const sorter =
                        sort?.employeeTypeId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `employeeTypeShortName ${sorter}`;
                }

                if (sort?.divisionId) {
                    const sorter =
                        sort?.divisionId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `divisionName  ${sorter}`;
                }

                if (sort?.levelId) {
                    const sorter =
                        sort?.levelId === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `shortName ${sorter}`;
                }

                if (sort?.contractStartDate) {
                    const sorter =
                        sort?.contractStartDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `contractStartDate ${sorter}`;
                }

                if (sort?.contractEndDate) {
                    const sorter =
                        sort?.contractEndDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `contractEndDate ${sorter}`;
                }

                if (sort?.location) {
                    const sorter =
                        sort?.location === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `location ${sorter}`;
                }

                if (sort?.shore) {
                    const sorter =
                        sort?.shore === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `shore ${sorter}`;
                }

                if (sort?.address) {
                    const sorter =
                        sort?.address === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `address ${sorter}`;
                }

                if (sort?.email) {
                    const sorter =
                        sort?.email === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `email ${sorter}`;
                }

                if (sort?.phoneNo) {
                    const sorter =
                        sort?.phoneNo === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `phoneNumber ${sorter}`;
                }

                if (sort?.costPerDay) {
                    const sorter =
                        sort?.costPerDay === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `costPerDay ${sorter}`;
                }

                if (sort?.salary) {
                    const sorter =
                        sort?.salary === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `salary ${sorter}`;
                }

                if (sort?.staffCare) {
                    const sorter =
                        sort?.staffCare === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `staffCare ${sorter}`;
                }

                if (sort.statusChangedDate) {
                    const sorter =
                        sort?.statusChangedDate === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `statusChangedDate ${sorter}`;
                }

                if (sort.comments) {
                    const sorter =
                        sort?.comments === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `comments ${sorter}`;
                }

                if (sort.statusOption) {
                    const sorter =
                        sort?.statusOption === "ascend" ? "ASC" : "DESC";
                    ORDER_BY = `statusOption ${sorter}`;
                }


                let where: string;
                if (param?.resourceFilterType === "resigned_resources") {
                    where = "deletedAt IS NOT NULL AND isResigned = 1";
                } else {
                    where = "deletedAt IS NULL";
                }
                //column filtration
                if (filter?.name) {
                    where = where.concat(
                        ` AND resourceName IN (${filter?.name.map(
                            (name: string) => {
                                return `"${name}"`;
                            }
                        )})`
                    );
                }

                if (filter?.employeeCode) {
                    where = where.concat(
                        ` AND employeeCode IN (${filter?.employeeCode.map(
                            (employeeCode: string) => {
                                return `"${employeeCode}"`;
                            }
                        )})`
                    );
                }

                if (filter?.employeeType) {
                    where = where.concat(
                        ` AND employeeTypeId IN (${filter?.employeeType.map(
                            (id: string) => {
                                return `"${id}"`;
                            }
                        )})`
                    );
                }

                if (filter?.divisionId) {
                    where = where.concat(
                        ` AND divisionId IN (${filter?.divisionId.map(
                            (id: string) => {
                                return `"${id}"`;
                            }
                        )})`
                    );
                }

                if (filter?.levelId) {
                    where = where.concat(
                        ` AND levelId IN (${filter?.levelId.map(
                            (id: string) => {
                                return `"${id}"`;
                            }
                        )})`
                    );
                }

                if (filter?.contractStartDate) {
                    where = where.concat(
                        ` AND contractStartDate IN (${filter?.contractStartDate.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }

                if (filter?.contractEndDate) {
                    where = where.concat(
                        ` AND contractEndDate IN (${filter?.contractEndDate.map(
                            (date: any) => {
                                return `"${date}"`;
                            }
                        )})`
                    );
                }

                if (filter?.statusChangedDate) {
                    where = where.concat(
                        ` AND statusChangedDate IN (${filter?.statusChangedDate.map(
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

                if (filter?.location) {
                    where = where.concat(
                        ` AND location IN (${filter?.location.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.shore) {
                    where = where.concat(
                        ` AND shore IN (${filter?.shore.map((value: string) => {
                            return `"${value}"`;
                        })})`
                    );
                }

                if (filter?.address) {
                    where = where.concat(
                        ` AND address IN (${filter?.address.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }
                if (filter?.email) {
                    where = where.concat(
                        ` AND email IN (${filter?.email.map((value: string) => {
                            return `"${value}"`;
                        })})`
                    );
                }

                if (filter?.phoneNumber) {
                    where = where.concat(
                        ` AND phoneNumber IN (${filter?.phoneNumber.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.contractType) {
                    where = where.concat(
                        ` AND contractType IN (${filter?.contractType.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.salary) {
                    where = where.concat(
                        ` AND salary IN (${filter?.salary.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.costPerDay) {
                    where = where.concat(
                        ` AND costPerDay IN (${filter?.costPerDay.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.staffCare) {
                    where = where.concat(
                        ` AND staffCare IN (${filter?.staffCare.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                if (filter?.statusOption) {
                    where = where.concat(
                        ` AND statusOption IN (${filter?.statusOption.map(
                            (value: string) => {
                                return `"${value}"`;
                            }
                        )})`
                    );
                }

                let sql = `
                SELECT
                    *
                FROM
                    (SELECT
                    r.id AS id, r.name AS resourceName,r.email AS email, r.location AS location, r.address AS address,
                    d.name AS divisionName, l.short_name AS shortName, r.employee_code as employeeCode, r.division_id AS divisionId,
                    r.shore AS shore, r.contract_start_date AS contractStartDate, r.contract_end_date AS contractEndDate,
                    r.staff_care AS staffCare, r.contract_type AS contractType, r.salary AS salary, r.level_id AS levelId,
                    r.phone_no AS phoneNumber, r.is_new_resource AS isNewResource, r.recruitement_date AS recruitementDate, 
                    r.cost_per_day AS costPerDay, r.status_option AS statusOption,
                    r.deleted_at AS deletedAt, r.is_resigned AS isResigned, r.employee_type_id AS employeeTypeId,
                    r.status_changed_date AS statusChangedDate, r.comments AS comments, r.is_re_recruit AS isReRecruit,
                        d.id AS 'division.divisionId', d.name AS 'division.divisionName',
                        l.id AS 'levels.levelId', l.name AS 'levels.levelName', l.short_name AS 'levels.shortName',
                        et.id AS 'employee_type.id', et.type AS 'employee_type.type', et.short_name AS 'employee_type.shortName', et.short_name AS employeeTypeShortName,
                    CONCAT("[",GROUP_CONCAT(JSON_OBJECT(
                        'skillId', s.id,
                        'skillName', s.name
                    )),"]") AS skills
                    FROM resource r
                    LEFT JOIN division d ON r.division_id = d.id
                    LEFT JOIN level l ON r.level_id = l.id
                    LEFT JOIN resource_skill rs ON r.id = rs.resource_id
                    LEFT JOIN skill s ON rs.skill_id = s.id
                    LEFT JOIN employee_type et ON r.employee_type_id = et.id
                    GROUP BY r.id) as temp
                WHERE
                ${where} AND
                    LOWER(CONCAT(resourceName, divisionName, shortName, skills, COALESCE(location, ''), COALESCE(staffCare, '')))
                LIKE
                    LOWER(REPLACE(:searchQuery, " ", "%"))
                ORDER BY ${ORDER_BY}
                `;

                if (queryOptions.action !== "export") {
                    sql = `${sql} LIMIT :limit OFFSET :offset`
                }

                const resources = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "RESOURCE",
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

                const totalResourceSql = `
                SELECT
                    *
                FROM
                    (SELECT
                    r.id AS id, r.name AS resourceName,r.email AS email, r.location AS location, r.address AS address,
                    d.name AS divisionName, l.short_name AS shortName, r.employee_code as employeeCode, r.division_id AS divisionId,
                    r.shore AS shore, r.contract_start_date AS contractStartDate, r.contract_end_date AS contractEndDate,
                    r.staff_care AS staffCare, r.contract_type AS contractType, r.salary AS salary, r.level_id AS levelId,
                    r.phone_no AS phoneNumber, r.is_new_resource AS isNewResource, r.recruitement_date AS recruitementDate, 
                    r.cost_per_day AS costPerDay, r.status_option AS statusOption,
                    r.status_changed_date AS statusChangedDate, r.comments AS comments, r.is_re_recruit AS isReRecruit,
                    r.deleted_at AS deletedAt, r.is_resigned AS isResigned, r.employee_type_id AS employeeTypeId,
                        d.id AS 'division.divisionId', d.name AS 'division.divisionName',
                        l.id AS 'levels.levelId', l.name AS 'levels.levelName', l.short_name AS 'levels.shortName',
                        et.id AS 'employeeType.id', et.type AS 'employeeType.type', et.short_name AS 'employeeType.shortName', et.short_name AS employeeTypeShortName,
                    CONCAT("[",GROUP_CONCAT(JSON_OBJECT(
                        'skillId', s.id,
                        'skillName', s.name
                    )),"]") AS skills
                    FROM resource r
                    LEFT JOIN division d ON r.division_id = d.id
                    LEFT JOIN level l ON r.level_id = l.id
                    LEFT JOIN resource_skill rs ON r.id = rs.resource_id
                    LEFT JOIN skill s ON rs.skill_id = s.id
                    LEFT JOIN employee_type et ON r.employee_type_id = et.id
                    GROUP BY r.id) as temp
                WHERE
                ${where} AND
                    LOWER(CONCAT(resourceName, divisionName, shortName, skills, COALESCE(location, ''), COALESCE(staffCare, '')))
                LIKE
                    LOWER(REPLACE(:searchQuery, " ", "%"))
                ORDER BY ${ORDER_BY};`;

                const totalResource = await rawQuery(totalResourceSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "RESOURCE",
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
                    result: resources,
                    total: totalResource?.length,
                };
                return result;
            } else {
                let where: any = { deletedAt: { [Op.eq]: null } };
                if (queryOptions?.type === "resigned_resources") {
                    where = {
                        deletedAt: { [Op.ne]: null },
                        isResigned: { [Op.eq]: true },
                    };
                }

                const filter: any = queryOptions?.filter
                    ? JSON.parse(queryOptions?.filter)
                    : null;

                if (filter?.skillIds && filter?.skillIds?.length === 1) {
                    where = {
                        ...where,
                        "$resourceSkills.skill_id$": {
                            [Op.in]: filter.skillIds,
                        },
                    };
                }

                //TODO: flter doenst work whern nested operaters
                // if (
                //     filter?.jobAvailability?.startDate &&
                //     filter?.jobAvailability?.endDate
                // ) {
                //     const { startDate, endDate } = filter.jobAvailability;

                //     where = {
                //         ...where,
                //         [Op.or]: {
                //             "$jobs.end_date$": {
                //                 [Op.and]: {
                //                     [Op.lt]: endDate,
                //                     [Op.lt]: startDate,
                //                 },
                //             },
                //             "$jobs.start_date$": {
                //                 [Op.and]: {
                //                     [Op.gt]: endDate,
                //                     [Op.gt]: startDate,
                //                 },
                //             },
                //         },
                //     };
                // }

                let options: any = {
                    order: [["name", "ASC"]],
                    raw: false,
                    attributes: [
                        "id",
                        "employee_code",
                        "name",
                        ["name", "resourceName"],
                        "address",
                        "location",
                        ["phone_no", "phoneNumber"],
                        "email",
                        "costPerDay",
                        "isNewResource",
                        "recruitementDate",
                        "divisionId",
                        "levelId",
                        "contractStartDate",
                        "contractEndDate",
                        "salary",
                        "staffCare",
                        "statusChangedDate"
                    ],
                    include: [
                        {
                            model: getDatabaseModel("DIVISION"),
                            as: "division",
                            attributes: ["id", "name"],
                        },
                        {
                            model: getDatabaseModel("LEAVE"),
                            as: "leaves",
                            attributes: [
                                "id",
                                "startDate",
                                "endDate",
                                "description",
                                "resourceId",
                                [
                                    literal(
                                        "(COALESCE(leaves.end_date, 0) - COALESCE(leaves.start_date, 0)+1) /86400"
                                    ),
                                    "totalDays",
                                ],
                            ],
                        },
                        {
                            model: getDatabaseModel("LEVEL"),
                            as: "level",
                            attributes: ["id", "name", "shortName"],
                        },
                        {
                            model: getDatabaseModel("RESOURCE_SKILL"),
                            as: "resourceSkills",
                            required: false,
                            include: [
                                {
                                    model: getDatabaseModel("SKILL"),
                                    as: "skill",
                                    attributes: ["id", "name"],
                                    required: false,
                                },
                            ],
                        },
                        {
                            model: getDatabaseModel("JOB"),
                            as: "jobs",
                            order: [["createdAt", "DESC"]],
                            attributes: [
                                "id",
                                "startDate",
                                "endDate",
                                "clientId",
                            ],
                            where: {
                                deletedAt: { [Op.eq]: null },
                            },
                            through: {
                                model: getDatabaseModel("JOB_RESOURCE"),
                                where: { isAssigned: true },
                                as: "jobResource",
                            },
                            required: false,
                        },
                    ],
                };
                let result: any = await findAll("RESOURCE", where, options);
                /* TODO: remove commented codes when after finalized */
                // if (
                //     filter?.jobAvailability?.startDate &&
                //     filter?.jobAvailability?.endDate
                // ) {
                //     const { clientId } =  filter?.jobAvailability
                //     result = result.filter((resource: any) => {
                //         const jobs = resource?.dataValues?.jobs || [];
                //         if (!jobs?.length) {
                //             return true;
                //         }
                //         const unavailable = jobs.find((element: any) => {
                //             const job = element.dataValues;
                //             return ( (
                //                 _.inRange(
                //                     filter?.jobAvailability?.endDate,
                //                     job.startDate,
                //                     job.endDate
                //                 ) ||
                //                 _.inRange(
                //                     filter?.jobAvailability?.startDate,
                //                     job.startDate,
                //                     job.endDate
                //                 ) ||
                //                 (job.startDate >=
                //                     filter?.jobAvailability?.startDate &&
                //                     job.endDate <=
                //                         filter?.jobAvailability?.endDate)
                //             ) && (job.clientId === clientId));
                //         });
                //         if (unavailable) {
                //             return false;
                //         } else {
                //             return true;
                //         }
                //     });
                // }
                if (filter?.type === "resourcesLeaveCount") {
                    result = result.map((resource: any) => {
                        const skillIdList: string[] = [];
                        const onLeave = resource?.leaves.filter(
                            (leave: any) => {
                                if (
                                    (leave.startDate <=
                                        filter?.jobAvailability?.startDate &&
                                        leave.endDate >=
                                            filter?.jobAvailability
                                                ?.startDate) ||
                                    (leave.startDate <=
                                        filter?.jobAvailability?.endDate &&
                                        leave.endDate >=
                                            filter?.jobAvailability?.endDate) ||
                                    (leave.startDate >=
                                        filter?.jobAvailability?.startDate &&
                                        leave.endDate <=
                                            filter?.jobAvailability?.endDate)
                                ) {
                                    return leave;
                                }
                            }
                        );
                        resource?.resourceSkills?.map((skill: any) => {
                            skillIdList.push(skill?.skillId);
                        });
                        // add filtered leaves for the resource
                        const updatedResource = {
                            ...resource?.dataValues,
                            onLeave,
                            skillIdList,
                        };
                        return updatedResource;
                    });
                }
                return result;
            }
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error("Error occured while retrieving resources.");
        }
    }

    /**
     * delete resource skills from resource skill table
     * @param resourceId: string
     * @param t: Transaction
     */
    async deleteAssignedSkills(resourceId: string, t: Transaction) {
        try {
            const result = await bulkDelete(
                "RESOURCE_SKILL",
                {
                    resourceId: resourceId,
                },
                {
                    transaction: t,
                }
            );
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error("Error occured while deleting assigned skills.");
        }
    }

    /**
     * deleteResource from resource table
     * @param resourceId: string
     * @param t: Transaction
     * @param loggedUser : any
     */
    async deleteResourceById(
        resourceId: string,
        t: Transaction,
        loggedUser: any
    ) {
        try {
            const result: KeyValueObject = await update(
                "RESOURCE",
                {
                    id: resourceId,
                    deletedAt: moment().unix(),
                    deletedBy: loggedUser.id,
                    isResigned: false,
                },
                {
                    transaction: t,
                }
            );
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error("Error occured while deleting resource.");
        }
    }

    /**
     * get skills of a resource
     * @param resourceId: string
     */
    async getSkillsByResourceId(resourceId: string) {
        try {
            const sql = `SELECT
                    skill_id AS skillId
                FROM
                    resource_skill
                WHERE
                    resource_id = :resourceId`;
            const result = await rawQuery(
                sql,

                {
                    raw: true,
                    nest: true,
                    model: "RESOURCE_SKILL",
                    type: QueryTypes.SELECT,
                    replacements: {
                        resourceId: resourceId,
                    },
                }
            );
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error("Error occured while reterieving resource skills.");
        }
    }

    /**
     * fetch resource return dates
     * @param
     */
    async getResourceAvailabilty(
        from: number | undefined,
        to: number | undefined,
        keywords: string | null = null,
        loggedUser: SessionUser
    ) {
        try {
            let where: any = { deletedAt: { [Op.eq]: null } };

            let jobWhere: any = { deletedAt: { [Op.eq]: null } };
            const { companyTimezone } = loggedUser;

            if (keywords) {
                where = {
                    ...where,
                    [Op.or]: [
                        {
                            name: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$division.name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$level.short_name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            location: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            email: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            staffCare: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$employee_type.type$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$employee_type.short_name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$skills.name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                    ],
                };
            }

            let options: any = {
                raw: false,
                attributes: [
                    "id",
                    "employee_code",
                    "name",
                    "costPerDay",
                    "isNewResource",
                    "recruitementDate",
                    "divisionId",
                    "levelId",
                    "location",
                    "email",
                    "staffCare",
                    "employeeTypeId",
                    "contractStartDate",
                ],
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
                    {
                        model: getDatabaseModel("JOB"),
                        as: "jobs",
                        order: [["createdAt", "DESC"]],
                        attributes: [
                            "id",
                            "rate",
                            "startDate",
                            "endDate",
                            "interviewDate",
                            "returnPercentage",
                            "statusId",
                            "deletedAt",
                        ],
                        where: jobWhere,
                        through: {
                            model: getDatabaseModel("JOB_RESOURCE"),
                            where: { isAssigned: true },
                            as: "jobResource",
                        },
                        required: false,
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
                    },
                    {
                        model: getDatabaseModel("EMPLOYEE_TYPE"),
                        as: "employee_type",
                        attributes: ["id", "type", "shortName"],
                    },
                    {
                        model: getDatabaseModel("SKILL"),
                        as: "skills",
                        attributes: ["id", "name"],
                        where: { deletedAt: { [Op.eq]: null } },
                        through: {
                            model: getDatabaseModel("RESOURCE_SKILL"),
                            as: "resourceSkills",
                        },
                        required: false,
                    },
                ],
            };

            let result: any = await findAll("RESOURCE", where, options);

            if (from && to) {
                // const processData: any = [];
                result = result.map((resource: any) => {
                    const jobs =
                        _.orderBy(
                            resource?.dataValues?.jobs,
                            ["startDate"],
                            ["asc"]
                        ) || [];
                    const contractStartDate = moment
                        .unix(resource?.contractStartDate)
                        .tz(companyTimezone);

                    const currentDate = moment
                        .unix(moment().unix())
                        .tz(companyTimezone);

                    if (!jobs?.length) {
                        return {
                            ...resource.dataValues,
                            isAvailable: true,
                            isNewResource:
                                resource?.contractStartDate &&
                                contractStartDate.startOf("D").unix() <=
                                    currentDate.startOf("D").unix()
                                    ? false
                                    : true,
                        };
                    }

                    const latestJobStartDate = moment
                        .unix(jobs[0]?.startDate)
                        .tz(companyTimezone);

                    if (currentDate.unix() < latestJobStartDate.unix()) {
                        return {
                            ...resource.dataValues,
                            isAvailable: true,
                            isNewResource:
                                resource?.contractStartDate &&
                                contractStartDate.startOf("D").unix() <=
                                    currentDate.startOf("D").unix()
                                    ? false
                                    : true,
                        };
                    }
                    const unavailable = jobs.find((element: any) => {
                        const job = element.dataValues;
                        return _.inRange(from, job.startDate, job.endDate);
                    });
                    return {
                        ...resource.dataValues,
                        isAvailable: !unavailable,
                        isNewResource: false,
                    };
                });
            }

            return result;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while searching resource.");
        }
    }

    /**
     * fetch resource return dates
     * @parama
     *        id : string
     *        queryOptions: any
     */
    async getResourceById(id: string, queryOptions: any) {
        try {
            let where: any = { id };

            if (queryOptions) {
                where = {
                    ...where,
                    ...queryOptions,
                };
            }

            let options: any = {
                raw: false,
                attributes: [
                    "id",
                    "employee_code",
                    "name",
                    ["name", "resourceName"],
                    "address",
                    "location",
                    ["phone_no", "phoneNumber"],
                    "email",
                    "costPerDay",
                    "isNewResource",
                    "recruitementDate",
                    "divisionId",
                    "levelId",
                    "shore",
                    "employeeTypeId",
                    "contractStartDate",
                    "contractEndDate",
                    "staffCare",
                    "contractType",
                    "salary",
                    "statusChangedDate",
                    "statusOption",
                    "comments",
                    "isResigned",
                    "createdAt",
                    "createdBy",
                    "updatedAt",
                    "updatedBy",
                ],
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
                    {
                        model: getDatabaseModel("LEAVE"),
                        as: "leaves",
                        attributes: [
                            "id",
                            "startDate",
                            "endDate",
                            "description",
                            [
                                literal(
                                    "(COALESCE(leaves.end_date, 0) - COALESCE(leaves.start_date, 0)+1) /86400"
                                ),
                                "totalDays",
                            ],
                        ],
                    },
                    {
                        model: getDatabaseModel("JOB_RESOURCE"),
                        as: "resourceJobs",
                        where: { isAssigned: true },
                        required: false,
                        include: [
                            {
                                model: getDatabaseModel("JOB"),
                                as: "job",
                                attributes: [
                                    "id",
                                    "rate",
                                    "startDate",
                                    "endDate",
                                    "interviewDate",
                                    "returnPercentage",
                                    "statusId",
                                    "grossProfit",
                                    "comments",
                                    "clientContact",
                                    "expectedEndDate",
                                    "jobLocation",
                                    "remoteWorking",
                                    "monthlyAllocation",
                                ],
                                required: false,
                                where: { deletedAt: null },
                                include: [
                                    {
                                        model: getDatabaseModel("STATUS"),
                                        as: "status",
                                    },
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
                                        model: getDatabaseModel("SKILL"),
                                        as: "skills",
                                        attributes: ["id", "name"],
                                        where: { deletedAt: { [Op.eq]: null } },
                                        through: {
                                            model: getDatabaseModel(
                                                "JOB_SKILL"
                                            ),
                                            as: "jobSKills",
                                        },
                                        required: false,
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        model: getDatabaseModel("RESOURCE_SKILL"),
                        as: "resourceSkills",
                        include: [
                            {
                                model: getDatabaseModel("SKILL"),
                                as: "skill",
                                attributes: ["id", "name"],
                                required: false,
                            },
                        ],
                    },
                    {
                        model: getDatabaseModel("EMPLOYEE_TYPE"),
                        as: "employee_type",
                        attributes: ["id", "shortName", "type"],
                    },
                ],
            };

            const result: any = await findOne("RESOURCE", where, options);

            // var resouceList = _(result)
            //     .groupBy("id")
            //     .map(function (items, id) {
            //         const jobs = _.map(items, "jobs");
            //         return {
            //             ...items[0],
            //             id: id,
            //             jobs: jobs.length && jobs[0]?.id ? jobs : [],
            //         };
            //     })
            //     .value();
            return result;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while searching job.");
        }
    }

    /**get all resources in a division */
    async getAllDivisionResources() {
        try {
            const sql = `SELECT
                    d.id as divisionId, d.name as divisionName, COUNT(r.id) as allDivisionResourceCount
                FROM
                    resource r
                LEFT JOIN division d
                    ON r.division_id  = d.id
                WHERE
                    r.deleted_at IS NULL
                GROUP  BY d.id`;
            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "JOB",
                type: QueryTypes.SELECT,
            });

            return result;
        } catch (error) {
            console.log("Resources ERROR: ", error);
            throw new Error(
                "Error occured while retrieving all resources in division."
            );
        }
    }

    /** Level-wise number of resources that have not been assigned to a job under each division
     * @param resourceIds:string[]
     */
    async getLevelWiseAvailbelDivisionResources(resourceIds: string[]) {
        try {
            const sql = `SELECT
                    r.id AS resourceId,
                    l.id AS levelId, l.short_name AS shortLevel, l.name AS levelName,
                    d.id AS divisionId, d.name AS divisionName
                FROM
                    resource r
                LEFT JOIN level l
                    ON r.level_id = l.id
                LEFT JOIN  division d
                    ON r.division_id = d.id 
                WHERE 
                    r.deleted_at IS NULL AND r.id IN (:resourceIds)`;
            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: _.isEmpty(resourceIds) ? [""] : resourceIds,
                },
            });

            return result;
        } catch (error) {
            console.log("Resources ERROR: ", error);
            throw new Error(
                "Error occured while retrieving available resources in division."
            );
        }
    }
    /**get available resource data in next month
     * @param resourceIds: string[]
     */
    async getNaxtMonthAvailableResCount(resourceIds: Array<string>) {
        try {
            const sql = `SELECT l.id AS levelId, l.short_name AS shortName , 
                COUNT(DISTINCT r.id) AS resCount, l.name AS name
                FROM resource r
                LEFT JOIN level l ON r.level_id = l.id 
                WHERE 
                    r.deleted_at IS NULL 
                    AND l.deleted_at IS NULL
                    AND r.id IN (:resourceIds)
                GROUP BY l.id `;
            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "LEVEL",
                type: QueryTypes.SELECT,
                replacements: {
                    resourceIds: !_.isEmpty(resourceIds) ? resourceIds : "",
                },
            });
            return result;
        } catch (error) {
            console.log("Resources ERROR: ", error);
            throw new Error(
                "Error occured while retrieving available resources in next month."
            );
        }
    }

    /**
     * Average rate of a resource from all the resources in each division
     */
    async getDivisionWiseAverageRate() {
        try {
            const sql = `SELECT
                    r.division_id AS id , d.name  AS name,
                    (SUM(j.rate)/COUNT(DISTINCT r.id)) AS averageRate
                FROM
                    resource r
                LEFT JOIN division d
                    ON r.division_id = d.id
                LEFT JOIN job_resource jr
                    ON r.id = jr.resource_id
                LEFT JOIN job j
                    ON jr.job_id = j.id
                WHERE
                    r.deleted_at IS NULL
                    AND d.deleted_at IS NULL
                    AND j.deleted_at IS NULL
                    AND jr.is_assigned = 1
                GROUP BY
                    r.division_id`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
            });

            return result;
        } catch (error) {
            console.log("Resources ERROR: ", error);
            throw new Error(
                "Error occured while retrieving division wise average rate per user"
            );
        }
    }

    /**
     * get level based average rate data
     */
    async getLevelBasedAvgData() {
        try {
            const sql = `SELECT
                    l.id AS levelId, l.name AS levelName,
                    d.id AS 'divisionList.id' ,d.name AS 'divisionList.name',
                    SUM(j.rate)/COUNT(j.id) AS 'divisionList.averageRate'
                FROM
                    resource r
                LEFT JOIN level l ON r.level_id = l.id
                LEFT JOIN division d ON r.division_id = d.id
                LEFT JOIN job_resource jr ON r.id = jr.resource_id
                LEFT JOIN job j ON jr.job_id = j.id
                WHERE
                    r.deleted_at IS NULL
                    AND j.deleted_at IS NULL
                    and jr.is_assigned = 1
                    AND d.deleted_at IS NULL
                    AND l.deleted_at IS NULL
                GROUP BY l.id, d.id`;

            const result = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
            });

            return result;
        } catch (error) {
            console.log("Resources ERROR: ", error);
            throw new Error(
                "Error occured while retrieving level based average rate"
            );
        }
    }
    /*
     * fetch resource return dates
     * @param
     */
    async getResourceTimelineData(
        from: number | undefined,
        to: number | undefined,
        keywords: string | null = null
    ) {
        try {
            console.log(from, to, keywords);

            let where: any = { deletedAt: { [Op.eq]: null } };

            if (keywords) {
                where = {
                    ...where,
                    [Op.or]: [
                        {
                            name: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$division.name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$level.name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$jobs.client.name$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            "$jobs.rate$": {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                        {
                            location: {
                                [Op.like]: `%${keywords}%`,
                            },
                        },
                    ],
                };
            }

            let options: any = {
                raw: false,
                attributes: [
                    "id",
                    "employee_code",
                    "name",
                    "costPerDay",
                    "isNewResource",
                    "recruitementDate",
                    "divisionId",
                    "levelId",
                ],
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
                    {
                        model: getDatabaseModel("LEAVE"),
                        as: "leaves",
                        // attributes: ["id", "name", ""],
                    },
                    {
                        model: getDatabaseModel("JOB"),
                        as: "jobs",
                        order: [["createdAt", "DESC"]],
                        attributes: [
                            "id",
                            "rate",
                            "startDate",
                            "endDate",
                            "interviewDate",
                            "returnPercentage",
                            "statusId",
                        ],
                        where: {
                            // endDate: {
                            //     [Op.between]: [from, to],
                            // },
                            deletedAt: { [Op.eq]: null },
                        },
                        through: {
                            model: getDatabaseModel("JOB_RESOURCE"),
                            where: { isAssigned: true },
                            as: "jobResource",
                        },
                        required: false,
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
                    },
                ],
            };

            const result: any = await findAll("RESOURCE", where, options);
            return result;
        } catch (error) {
            console.log("JobService ERROR: ", error);
            throw new Error("Error occured while searching resource.");
        }
    }

    async getUnassignedJobsResources() {
        try {
            const sql = `SELECT 
                    r.id
                FROM 
                    resource r 
                WHERE 
                    r.id NOT IN (
                        SELECT 
                            jr.resource_id 
                        FROM 
                            job_resource jr 
                        WHERE jr.job_id IN (
                                    SELECT j.id
                                    FROM job j
                                    WHERE j.deleted_at IS NULL)
                                AND jr.is_assigned = 1)
                    AND  r.deleted_at IS NULL;`;

            const jobUnAssignedResIds = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
            });

            const result = jobUnAssignedResIds.map((resource: any) => {
                return resource.id;
            });
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error(
                "Error occured while getting unassigned jobs resources"
            );
        }
    }

    async getLevelWiseUnAssignedResData(levelId: string) {
        try {
            const sql = `SELECT r.id, r.name, l.short_name AS levelName 
                FROM resource r 
                LEFT JOIN level l ON r.level_id = l.id
                WHERE r.id NOT IN (
                    SELECT jr.resource_id 
                    FROM  job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id  
                    WHERE j.deleted_at IS NULL 
                    AND jr.is_assigned = 1)
                AND r.level_id =:levelId
                AND r.deleted_at IS NULL;`;

            const resources = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
                replacements: {
                    levelId: levelId,
                },
            });

            const result = resources.map((resource: any) => {
                return {
                    id: resource.id,
                    name: resource.name,
                    startData: 0,
                    levelName: resource.levelName,
                };
            });
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error(
                "Error occured while getting unassigned jobs resources by level"
            );
        }
    }

    async getDivisionWiseUnAssignedResData(divisionId: string) {
        try {
            const sql = `SELECT r.id, r.name, l.short_name AS levelName 
                FROM resource r 
                LEFT JOIN level l ON r.level_id = l.id
                WHERE r.id NOT IN (
                    SELECT jr.resource_id 
                    FROM  job j
                    LEFT JOIN job_resource jr ON j.id = jr.job_id  
                    WHERE j.deleted_at IS NULL 
                    AND jr.is_assigned = 1)
                AND r.division_id =:divisionId 
                AND r.deleted_at IS NULL;`;

            const resources = await rawQuery(sql, {
                raw: true,
                mapToModel: true,
                nest: true,
                model: "RESOURCE",
                type: QueryTypes.SELECT,
                replacements: {
                    divisionId: divisionId,
                },
            });

            const result = resources.map((resource: any) => {
                return {
                    id: resource.id,
                    name: resource.name,
                    startData: 0,
                    levelName: resource.levelName,
                };
            });
            return result;
        } catch (error) {
            console.log("ResourceService ERROR: ", error);
            throw new Error(
                "Error occured while getting unassigned jobs resources by level"
            );
        }
    }

    /**
     * get all resource with jobs who have end date in future data
     * @param currentDate number - current date timestamp from miliseconds
     * @param returningDays: number
     */
    async getFutureEndDatedJobResources(
        currentDate: number,
        returningDays: number
    ) {
        const where = {
            deletedAt: { [Op.eq]: null },
        };

        let jobWhere: any = {
            deletedAt: { [Op.eq]: null },
        };

        if (returningDays === 60) {
            jobWhere = {
                ...jobWhere,
                endDate: { [Op.gte]: currentDate },
            };
        }
        const options = {
            raw: false,
            attributes: ["id", "employee_code", "name"],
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
                {
                    model: getDatabaseModel("JOB"),
                    as: "jobs",
                    order: [["endDate", "ASC"]],
                    attributes: [
                        "id",
                        "rate",
                        "startDate",
                        "endDate",
                        "interviewDate",
                        "returnPercentage",
                        "statusId",
                    ],
                    where: jobWhere,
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
                {
                    model: getDatabaseModel("EMPLOYEE_TYPE"),
                    as: "employee_type",
                    attributes: ["id", "type", "shortName"],
                },
                {
                    model: getDatabaseModel("SKILL"),
                    as: "skills",
                    attributes: ["id", "name"],
                    where: { deletedAt: { [Op.eq]: null } },
                    through: {
                        model: getDatabaseModel("RESOURCE_SKILL"),
                        as: "resourceSkills",
                    },
                    required: false,
                },
            ],
        };

        const result: any = await findAll("RESOURCE", where, options);

        return result;
    }
}

export default new ResourceService();
