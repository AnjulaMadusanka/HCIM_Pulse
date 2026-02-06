import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";

import { CreateLeaveDto, UpdateLeaveDto } from "./leave.dto";
import { leaveValidation } from "validators";
import LeaveService from "services/leaveService";
import { SessionUser } from "modules/auth/auth.dto";

/**
 * Get Leave List
 */
export const getLeaveList = async (
    queryOptions: KeyValueObject,
    sort: KeyValueObject,
    limit: number,
    offset: number,
    pagination: boolean
): Promise<Response> => {
    try {
        const leaves = await LeaveService.getAllLeaves(
            queryOptions,
            sort,
            limit,
            offset,
            pagination
        );

        if (!leaves) {
            return response(true, 404, "Leaves could not be found");
        }

        return response(false, 200, "Leaves Retrieved Successfully", leaves);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get leaves", {});
    }
};

/**
 * Create Leave List
 */

export const createLeave = async (
    data: CreateLeaveDto,
    loggedUser: SessionUser
): Promise<Response> => {
    try {
        const validationResult: Response = await leaveValidation.validateLeavetData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const leave: any = await LeaveService.createLeave(data, loggedUser);

        if (!leave?.id) {
            return response(true, 500, "Error occured while creating leave");
        }

        return response(
            false,
            201,
            "New Leave has been created successfully.",
            leave
        );
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while creating leave", {});
    }
};

/**
 * Update Leave List
 */

export const updateLeaveById = async (
    id: string,
    data: UpdateLeaveDto,
    loggedUser: SessionUser
): Promise<Response> => {
    try {
        const currentData = await LeaveService.getLeaveById(id);

        if (!currentData) {
            return response(true, 404, "Leave could not be found!");
        }

        const validationResult: Response = await leaveValidation.validateLeavetData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const result = await LeaveService.updateLeaveById(data, loggedUser);

        if (!result) {
            return response(true, 500, "Error occured while creating result");
        }

        return response(false, 200, "Leave updated successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating leave", {});
    }
};

/**
 * Delete Leave by id
 */

export const deleteLeaveById = async (id: string): Promise<Response> => {
    try {
        const currentData = await LeaveService.getLeaveById(id);
        if (!currentData) {
            return response(true, 404, "Leave could not be found!");
        }

        /* TODO: check constraints */

        const deleted = await LeaveService.deleteLeaveById(id);

        if (!deleted) {
            return response(
                true,
                500,
                "Error occured while deleting the leave"
            );
        }

        return response(false, 200, "Leave deleted successfully.", deleted);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while delete leave", {});
    }
};
