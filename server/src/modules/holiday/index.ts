import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";

import { CreateHolidayDto, UpdateHolidayDto } from "./holiday.dto";
import { holidayValidation } from "validators";
import HolidayService from "services/holidayService";

/**
 * Get Holidays
 */
export const getHolidayById = async (
    id: string,
    _queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        // const queryOptions = { ...queryOpts };
        const result = await HolidayService.getHolidayById(id);

        if (!result) {
            return response(true, 404, "Holidays could not be found!");
        }
        return response(false, 200, "Holiday recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while getting holidays", {});
    }
};

/**
 * Get Holidays
 */
export const getHolidayList = async (
    queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        const holidays = await HolidayService.getAllHolidays(queryOpts);

        if (!holidays) {
            return response(true, 404, "Holidays could not be found");
        }

        return response(
            false,
            200,
            "Holidays Retrieved Successfully",
            holidays
        );
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while getting holidays", []);
    }
};

/**
 * Create Holidays
 */

export const createHoliday = async (
    data: CreateHolidayDto
): Promise<Response> => {
    try {
        const validationResult: Response = await holidayValidation.validateHolidaytData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const holiday = await HolidayService.createHoliday(data);

        if (!holiday?.id) {
            return response(true, 500, "Error occured while creating holiday");
        }

        return response(
            false,
            201,
            "New Holiday has been created successfully.",
            holiday
        );
    } catch (error) {
        logMessage("error", error);
        console.log("ERRor>>>>>>>", error);
        return response(true, 500, "Error occurred while creating holiday", {});
    }
};

/**
 * Update Holidays
 */

export const updateHolidayById = async (
    id: string,
    data: UpdateHolidayDto
): Promise<Response> => {
    try {
        const validationResult: Response = await holidayValidation.validateHolidaytData(
            data
        );

        if (validationResult.error) {
            return validationResult;
        }

        const { title, startDate, endDate, description } = data;
        const updateData = {
            id,
            title,
            startDate,
            endDate,
            description,
        };

        const result = await HolidayService.updateHolidayById(updateData);

        if (!result) {
            return response(true, 500, "Error occured while creating result");
        }

        return response(false, 200, "Holiday updated successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating holiday", {});
    }
};

/**
 * Delete Holiday by id
 */

export const deleteHolidayById = async (id: string): Promise<Response> => {
    try {
        const currentData = await HolidayService.getHolidayById(id);
        if (!currentData) {
            return response(true, 404, "Holiday could not be found!");
        }

        /* TODO: check constraints */

        const deleted = HolidayService.deleteHolidayById(id);

        if (!deleted) {
            return response(
                true,
                500,
                "Error occured while deleting the holiday"
            );
        }

        return response(false, 200, "Holiday deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while delete holiday", {});
    }
};
