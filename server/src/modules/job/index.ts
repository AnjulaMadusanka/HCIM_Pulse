import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";

import { CreateJobDto, UpdateJobDto } from "./job.dto";
import { jobValidation } from "validators";
import JobService from "services/jobService";
import JobAuditLog from "modules/audit/job";

/**
 * Get Job List
 */
export const getJobById = async (
    id: string,
    _queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        // const queryOptions = { ...queryOpts };
        const result = await JobService.getJobById(id);

        if (!result) {
            return response(true, 404, "Job could not be found!");
        }
        return response(false, 200, "Job recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get jobs", {});
    }
};

/**
 * Get Job List
 */
export const getJobList = async (
    queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        const jobs = await JobService.getAllJob(queryOpts);

        if (!jobs) {
            return response(true, 404, "Job List could not be found");
        }

        return response(false, 200, "Job List Retrieved Successfully", jobs);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get jobs", {});
    }
};

/**
 * Create Job List
 */

export const createJob = async (
    data: CreateJobDto,
    loggedUser: any
): Promise<Response> => {
    try {
        const validationResult: Response = await jobValidation.validateJobtData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const job: any = await JobService.createJob(data, loggedUser);

        if (!job?.id) {
            return response(true, 500, "Error occured while creating job");
        }

        new JobAuditLog().create({
            createdAt: job?.createdAt,
            createdBy: job?.createdBy,
            updatedAt: null,
            updatedBy: null,
            nextStateData: job,
            prevStateData: null,
            recordId: job?.id,
        });
        return response(
            false,
            201,
            "New Job has been created successfully.",
            job
        );
    } catch (error) {
        logMessage("error", error);
        console.log("ERRor>>>>>>>", error);
        return response(true, 500, "Error occurred while creating job", {});
    }
};

/**
 * Update Job List
 */

export const updateJobById = async (
    id: string,
    data: UpdateJobDto,
    loggedUser: any
): Promise<Response> => {
    try {
        const currentData = await JobService.getJobById(id);

        if (!currentData) {
            return response(true, 404, "Job could not be found!");
        }

        const validationResult: Response = await jobValidation.validateJobtData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const result = await JobService.updateJobById(data, loggedUser);

        if (!result) {
            return response(true, 500, "Error occured while creating result");
        }
        const prevJob: any = currentData;
        const updatedJob: any = result;
        new JobAuditLog().update({
            prevStateData: prevJob,
            nextStateData: updatedJob,
            recordId: updatedJob?.id,
            createdAt: updatedJob?.createdAt,
            createdBy: updatedJob?.createdBy,
            updatedAt: updatedJob?.updatedAt,
            updatedBy: updatedJob?.updatedBy,
        });
        return response(false, 200, "Job updated successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating job", {});
    }
};

/**
 * Delete Job by id
 */

export const deleteJobById = async (
    id: string,
    loggedUser: any
): Promise<Response> => {
    try {
        const currentData = await JobService.getJobById(id);
        if (!currentData) {
            return response(true, 404, "Job could not be found!");
        }

        /* TODO: check constraints */

        const deleted = JobService.deleteJobById(id, loggedUser);

        if (!deleted) {
            return response(true, 500, "Error occured while deleting the job");
        }

        return response(false, 200, "Job deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while delete job", {});
    }
};
