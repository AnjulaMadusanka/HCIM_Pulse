import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";

import { CreateStatusDto, UpdateStatusDto } from "./status.dto";
import { statusValidation } from "validators";
import StatusService from "services/statusService";
import { findOne } from "database";

/**
 * Get Status List
 */
export const getStatusById = async (
    id: string,
    _queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        // const queryOptions = { ...queryOpts };
        const result = await StatusService.getStatusById(id);

        if (!result) {
            return response(true, 404, "Status List could not be found!");
        }
        return response(false, 200, "Status recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get status", {});
    }
};

/**
 * Get Status List
 */
export const getStatusList = async (
    queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        const status = await StatusService.getAllStatus(queryOpts);

        if (!status) {
            return response(true, 404, "Status List could not be found");
        }

        return response(
            false,
            200,
            "Status List Retrieved Successfully",
            status
        );
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get status", {});
    }
};

/**
 * Create Status List
 */

export const createStatus = async (
    data: CreateStatusDto
): Promise<Response> => {
    try {
        const validationResult: Response = await statusValidation.validateStatustData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const status = await StatusService.createStatus(data);

        if (!status?.id) {
            return response(true, 500, "Error occured while creating status");
        }

        return response(
            false,
            201,
            "New Status has been created successfully.",
            status
        );
    } catch (error) {
        logMessage("error", error);
        console.log("ERRor>>>>>>>", error);
        return response(true, 500, "Error occurred while creating status", {});
    }
};

/**
 * Update Status List
 */

export const updateStatusById = async (
    id: string,
    data: UpdateStatusDto
): Promise<Response> => {
    try {
        const { name, description, colorCode } = data;

        const currentData = await StatusService.getStatusById(id);
        if (!currentData) {
            return response(true, 404, "Status could not be found!");
        }

        const validationResult: Response = await statusValidation.validateStatustData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const updateData = {
            id,
            name,
            description,
            colorCode,
        };

        const result = await StatusService.updateStatusById(updateData);

        if (!result) {
            return response(true, 500, "Error occured while creating result");
        }

        return response(false, 200, "Status updated successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating status", {});
    }
};

/**
 * Delete Status by id
 */

export const deleteStatusById = async (id: string, loggedUser: any): Promise<Response> => {
    try {
        const currentData = await StatusService.getStatusById(id);
        if (!currentData) {
            return response(true, 404, "Status could not be found!");
        }
        const isAssigned = await findOne("JOB", {
            statusId: id,
            deletedAt: null,
        });
        if (isAssigned) {
            return response(true, 422, "This status has related resources");
        }
        const deleted = StatusService.deleteStatusById(id, loggedUser);

        if (!deleted) {
            return response(
                true,
                500,
                "Error occured while deleting the status"
            );
        }

        return response(false, 200, "Status deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while delete status", {});
    }
};
