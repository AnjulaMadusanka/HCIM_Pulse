import { findOne, getById } from "database";
import { checkSchema, param } from "express-validator";
import { response, Response } from "helpers/apiResponse";
import {
    CreateHolidayDto,
    UpdateHolidayDto,
} from "modules/holiday/holiday.dto";
import { Op } from "sequelize";
import { FindOptions } from "sequelize/types";
import { pickBy, identity } from "lodash";

/**
 * api request validation
 * @param data
 * @returns
 *
 */

export const holidayCreateRules = (): any => {
    return [
        checkSchema({
            title: {
                isEmpty: {
                    errorMessage: "Title field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
            },
            description: {
                isEmpty: {
                    errorMessage: "Description field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
            },
            startDate: {
                isDecimal: {
                    errorMessage: "Invalid start date",
                },
            },
            endDate: {
                isDecimal: {
                    errorMessage: "Invalid end date",
                },
            },
        }),
    ];
};

export const holidayUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("Holiday Id is required"),
        checkSchema({
            title: {
                isEmpty: {
                    errorMessage: "Title field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
                optional: { options: { nullable: true } },
            },
            description: {
                isEmpty: {
                    errorMessage: "Description field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
                optional: { options: { nullable: true } },
            },
            startDate: {
                isDecimal: {
                    errorMessage: "Invalid start date",
                },
                optional: { options: { nullable: true } },
            },
            endDate: {
                isDecimal: {
                    errorMessage: "Invalid end date",
                },
                optional: { options: { nullable: true } },
            },
        }),
    ];
};

/**
 * validate create/update holiday domain
 * @param data
 * @returns
 *
 */

export const validateHolidaytData = async (
    data: UpdateHolidayDto | CreateHolidayDto | any
): Promise<Response> => {
    const holidayData = pickBy(data, identity);
    let currentData: any = {};
    let targetResult: any = holidayData;
    if (holidayData?.id)
        currentData = await getById("HOLIDAY", holidayData?.id);
    if (!currentData) {
        return response(true, 404, "Holiday could not be found!");
    }

    // object if update successed
    if (holidayData?.id) {
        targetResult = {
            ...currentData,
            ...holidayData,
        };
    }

    const options: FindOptions = {
        limit: 1,
        raw: true,
    };

    //check combination date existance
    let combinationWhere: any = {
        [Op.or]: {
            startDate: {
                [Op.between]: [targetResult.startDate, targetResult.endDate],
            },
            endDate: {
                [Op.between]: [targetResult.startDate, targetResult.endDate],
            },
            [Op.and]: {
                startDate: {
                    [Op.lte]: targetResult.startDate,
                },
                endDate: {
                    [Op.gte]: targetResult.endDate,
                },
            },
        },
    };

    let whereCondition: any = {
        [Op.and]: [
            { title: { [Op.eq]: holidayData.title } },
            ...(("id" in holidayData && [
                { id: { [Op.ne]: holidayData.id } },
            ]) ||
                []),
            combinationWhere,
        ],
    };

    const duplicateHolidayName = await findOne(
        "HOLIDAY",
        whereCondition,
        options
    );
    if (duplicateHolidayName) {
        return response(true, 422, "Holiday already exists");
    }

    if (
        holidayData?.startDate &&
        holidayData?.endDate &&
        holidayData?.startDate > holidayData?.endDate
    ) {
        return response(true, 422, "Start date shouldn't be behind end date ");
    }

    if (
        holidayData?.startDate &&
        holidayData?.startDate > currentData.endDate
    ) {
        return response(true, 422, "Should be a date before End Date");
    }

    if (holidayData?.endDate && holidayData?.endDate < currentData.startDate) {
        return response(true, 422, "Should be a date after Start Date");
    }

    //check combination date existance
    // if ("id" in holidayData) {
    //     combinationWhere = {
    //         ...combinationWhere,
    //         id: { [Op.ne]: holidayData.id },
    //     };
    // }
    // const findcombination = await findOne("HOLIDAY", combinationWhere, {
    //     limit: 1,
    // });
    // if (findcombination) {
    //     return response(true, 422, "The holiday combination already exists");
    // }

    return response(false, 200, "Valid holiday Data");
};
