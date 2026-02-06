import { response, Response } from "helpers/apiResponse";

import { logMessage } from "util/Logger";

import { configurationUpsertRules } from "./company.dto";
import { companyValidation  } from "validators";
import CompanyService from "services/companyService";
import { KeyValueObject } from "common";

/**
 * Get Configurations
 */
export const getConfigurations = async (
): Promise<Response> => {
    try {
        const result = await CompanyService.getConfigurations();

        if (!result) {
            return response(true, 404, "Configurations could not be found! Please create the configurations");
        }
        return response(false, 200, "Configurations recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get configurations", {});
    }
};

export const upsertConfigurations = async (
    data: configurationUpsertRules
): Promise<Response> => {
    try {

        const validationResult: Response = await companyValidation.validateConfigurationData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const configuration: KeyValueObject = await CompanyService.upsertConfigurations(data);

        if (!configuration?.id) {
            return response(true, 500, "Error occured while updating configuration");
        }

        return response(
            false,
            201,
            "Configurations has been updated successfully.",
            configuration
        );

    } catch (error) {
        logMessage("error", error);
        console.log("ERRor>>>>>>>", error);
        return response(true, 500, "Error occurred while updating configuration", {});
    }
};

export const getHolidayAPICountryList = async (   
): Promise<Response> => {
    try {
        const result = await CompanyService.getHolidayAPICountryList();

        if (!result) {
            return response(true, 404, "Countries could not be found");
        }
        return response(false, 200, "Countries recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get contries", {});
    }
};
