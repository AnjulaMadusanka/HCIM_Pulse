import { findAll, findOne } from "database";
import { checkSchema, param } from "express-validator";
import { response, Response } from "helpers/apiResponse";
import { CreateLeaveDto, UpdateLeaveDto } from "modules/leave/leave.dto";
import { Op } from "sequelize";
import { FindOptions } from "sequelize/types";
import moment from "moment";
import { getPublicHolidayList } from "util/Holiday";
import { PublicHoliday } from "modules/holiday/holiday.dto";
import { getDaysBetweenDates } from "util/utill";
import { startCase } from "lodash";
import companyService from "services/companyService";
import { KeyValueObject } from "common";
/**
 * api request validation
 * @param data
 * @returns
 *
 */

export const leaveCreateRules = (): any => {
    return [
        checkSchema({
            resourceId: {
                isEmpty: {
                    errorMessage: "Resource field is Required",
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
                optional: { options: { nullable: true } },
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

export const leaveUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("Leave Id is required"),
        checkSchema({
            title: {
                isEmpty: {
                    errorMessage: "Resource field is Required",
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
 * validate create/update leave domain
 * @param data
 * @returns
 *
 */

export const validateLeavetData = async (
    leaveData: CreateLeaveDto | UpdateLeaveDto
): Promise<Response> => {
    const { startDate, endDate, resourceId } = leaveData;

    if (endDate < startDate) {
        return response(true, 422, "Start date shouldn't be behind end date ");
    }

    const options: FindOptions = {
        limit: 1,
    };
    //check combination name existance
    let whereCondition: any = {
        resourceId,
        [Op.or]: {
            startDate: {
                [Op.between]: [startDate, endDate],
            },
            endDate: {
                [Op.between]: [startDate, endDate],
            },
            [Op.and]: {
                startDate: {
                    [Op.lte]: startDate,
                },
                endDate: {
                    [Op.gte]: endDate,
                },
            },
        },
    };

    if ("id" in leaveData) {
        whereCondition = { ...whereCondition, id: { [Op.ne]: leaveData.id } };
    }

    const findcombination = await findOne("LEAVE", whereCondition, options);
    if (findcombination) {
        return response(
            true,
            422,
            "The leave combination already exists for the resource"
        );
    }
    //check holiday or non-working day included to the leave range
    whereCondition = {
        [Op.or]: {
            startDate: {
                [Op.between]: [startDate, endDate],
            },
            endDate: {
                [Op.between]: [startDate, endDate],
            },
            [Op.and]: {
                startDate: {
                    [Op.lte]: startDate,
                },
                endDate: {
                    [Op.gte]: endDate,
                },
            },
        },
        deletedAt: null,
    };
    //check company holiday existance
    const companyHolidays = await findAll("HOLIDAY", whereCondition, {
        order: [["startDate", "ASC"]],
    });
    if (companyHolidays?.length) {
        return response(
            true,
            422,
            "You cannot apply for leaves on holidays/non-working days"
        );
    }

    //check public holiday existance
    const companyConfig: KeyValueObject = await companyService.getConfigurations();
    const companyTimezone = companyConfig?.timezone
        ? companyConfig?.timezone.split(" ")[0]
        : null;
    const { countryCode, stateCode } = companyConfig;

    const startDateYear: number = moment
        .unix(startDate)
        .tz(companyTimezone)
        .year(); //year of leave start date

    const endDateYear: number = moment.unix(endDate).tz(companyTimezone).year(); // year of leave end date

    let publicHolidayList: PublicHoliday[] = [];
    if (startDateYear !== endDateYear) {
        const startDateYrPublicHolidayList: PublicHoliday[] = await getPublicHolidayList(
            countryCode,
            stateCode,
            startDateYear
        );
        const endDateYrPublicHolidayList = await getPublicHolidayList(
            countryCode,
            stateCode,
            endDateYear
        );
        publicHolidayList = startDateYrPublicHolidayList.concat(
            endDateYrPublicHolidayList
        );
    } else {
        publicHolidayList = await getPublicHolidayList(
            countryCode,
            stateCode,
            startDateYear
        );
    }
    const filteredPublicHolidays: PublicHoliday[] = [];
    publicHolidayList.map((holiday: PublicHoliday) => {
        if (
            startDate <= moment(holiday.date).unix() &&
            endDate >= moment(holiday.date).unix()
        ) {
            filteredPublicHolidays.push(holiday);
        }
    });

    if (filteredPublicHolidays?.length) {
        return response(
            true,
            422,
            "You cannot apply for leaves on holidays/non-working days"
        );
    }

    //check non working day existance
    const startDateFormat: string = moment
        .unix(startDate)
        .tz(companyTimezone)
        .startOf("day")
        .format("YYYY-MM-DD");
    const endDateForamt: string = moment
        .unix(endDate)
        .tz(companyTimezone)
        .endOf("day")
        .format("YYYY-MM-DD");

    const companyNonWorkingDays: string[] = companyConfig?.nonWorkingDay;
    const dateList: string[] = getDaysBetweenDates(
        moment(startDateFormat),
        moment(endDateForamt),
        "dddd",
        companyTimezone
    );
    const filteredNonWorkingDays = companyNonWorkingDays?.find((day: string) =>
        dateList.includes(startCase(day))
    );
    if (filteredNonWorkingDays?.length) {
        return response(
            true,
            422,
            "You cannot apply for leaves on holidays/non-working days"
        );
    }
    return response(false, 200, "Valid leave Data");
};
