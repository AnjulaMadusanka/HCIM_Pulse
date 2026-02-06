import { findOne } from "database";
import { checkSchema, param } from "express-validator";
import { response, Response } from "helpers/apiResponse";
import { CreateJobDto, UpdateJobDto } from "modules/job/job.dto";
import { pickBy, identity } from "lodash";
import JobService from "services/jobService";

/**
 * api request validation
 * @param data
 * @returns
 *
 */

export const jobCreateRules = (): any => {
    return [
        checkSchema({
            resourceId: {
                isEmpty: {
                    errorMessage: "Job name field is Required",
                    negated: true,
                },
            },
            clientId: {
                isEmpty: {
                    errorMessage: "Client name field is Required",
                    negated: true,
                },
            },
            accountManagerId: {
                isEmpty: {
                    errorMessage: "Account Manager name field is Required",
                    negated: true,
                },
            },
            rate: {
                isDecimal: {
                    errorMessage: "Invalid rate value",
                },
            },
            startDate: {
                isDecimal: {
                    errorMessage: "Invalid start date format",
                },
            },
            endDate: {
                isDecimal: {
                    errorMessage: "Invalid end date format",
                },
            },
            interviewDate: {
                isDecimal: {
                    errorMessage: "Invalid interview date format",
                },
                optional: { options: { nullable: true } },
            },
            returnPercentage: {
                isDecimal: {
                    errorMessage: "Invalid rturn percentage",
                },
                optional: { options: { nullable: true } },
            },
            skillIds: {
                isEmpty: {
                    errorMessage: "Skills Required",
                    negated: true,
                },
            },
            statusId: {
                isEmpty: {
                    errorMessage: "Status field is Required",
                    negated: true,
                },
            },
        }),
    ];
};

export const jobUpdateRules = (): any => {
    return [param("id").not().isEmpty().withMessage("Job Id is required")];
};

/**
 * validate create/update job domain
 * @param data
 * @returns
 *
 */

export const validateJobtData = async (
    data: CreateJobDto | UpdateJobDto | any,
): Promise<Response> => {
    const jobData = pickBy(data, identity);

    let currentData: any = {};
    let targetResult: any = jobData;
    let proposedResource: any = {};
    if (jobData?.id) {
        currentData = await JobService.getJobById(jobData?.id);
        if (!currentData) {
            return response(true, 404, "Job could not be found");
        }
        currentData.resourceId = currentData?.jobResource?.resourceId;
    }

    if (jobData?.resourceId) {
        proposedResource = await findOne("RESOURCE", {
            id: jobData?.resourceId,
            deletedAt: null,
        });

        if (!proposedResource) {
            return response(true, 422, "Resource could not be found");
        }
    }

    // object if update successed
    if (jobData?.id) {
        targetResult = {
            ...currentData,
            ...jobData,
        };
    }

    // const { resourceId } = targetResult;

    if (data?.startDate && data?.startDate > targetResult.endDate) {
        return response(true, 422, "Should be a date before End Date");
    }

    if (data?.endDate && data?.endDate < targetResult.startDate) {
        return response(true, 422, "Should be a date after Start Date");
    }
    return response(false, 200, "Valid job Data");
};
