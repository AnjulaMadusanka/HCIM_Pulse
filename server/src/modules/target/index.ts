import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";

import { CreateTargetDto, UpdateTargetDto } from "./target.dto";
import TargetService from "services/targetService";
import { targetValidation } from "validators";
import { isEmpty } from "lodash";

/**
 * Create Targets
 */

export const createTarget = async (
    data: CreateTargetDto
): Promise<Response> => {
    try {
        const validationResult: Response = await targetValidation.validateTargetData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const target = await TargetService.createTarget(data);

        if (!target?.id) {
            return response(true, 500, "Error occured while creating target");
        }

        return response(
            false,
            201,
            "New Target has been created successfully.",
            target
        );
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while creating target", {});
    }
};

/**
 * Update Targets
 */

export const updateTargetById = async (
    id: string,
    data: UpdateTargetDto
): Promise<Response> => {
    try {
        const { divisionId, date, value } = data;

        const currentData = await TargetService.getTargetById(id);
        if (!currentData) {
            return response(true, 404, "Target could not be found!");
        }
        let validateData: any;
        if (isEmpty(divisionId)) {
            const updateTarget =  await TargetService.getTargetById(data.id)
            validateData = {
                ...data,
                divisionId: updateTarget.divisionId
            }
        } else {
            validateData = data;
        }
        const validationResult: Response = await targetValidation.validateTargetData(
            validateData
        );

        if (validationResult.error) {
            return validationResult;
        }
        const updateData = {
            id,
            divisionId,
            date,
            value,
        };

        const result = await TargetService.updateTargetById(updateData);

        if (!result) {
            return response(true, 500, "Error occured while creating result");
        }

        return response(false, 200, "Target updated successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating target", {});
    }
};

/**
 * Get Targets
 */
export const getTargetList = async (
    queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        const targets = await TargetService.getAllTargets(queryOpts);

        if (!targets) {
            return response( true, 404, "Targets could not be found");
        }

        return response(false, 200, "Targets Retrieved Successfully", targets);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get targets", {});
    }
};

/**
 * Delete Target by id
 */

export const deleteTargetById = async (id: string): Promise<Response> => {
    try {
        const currentData = await TargetService.getTargetById(id);
        if (!currentData) {
            return response(true, 404, "Target could not be found!");
        }

        /* TODO: check constraints */

        const deleted = TargetService.deleteTargetById(id)

        if (!deleted) {
            return response( true, 500, "Error occured while deleting the target");
        }

        return response(false, 200, "Target deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while delete target", {});
    }
};
