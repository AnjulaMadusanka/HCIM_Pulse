import { findOne } from "database";
import { checkSchema, param } from "express-validator";
import { response, Response } from "helpers/apiResponse";
import { CreateStatusDto, UpdateStatusDto } from "modules/status/status.dto";
import { Op } from "sequelize";
import { FindOptions } from "sequelize/types";

/**
 * api request validation
 * @param data
 * @returns
 *
 */

export const statusCreateRules = (): any => {
    return [
        checkSchema({
            name: {
                isEmpty: {
                    errorMessage: "Status name field is Required",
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
            colorCode: {
                isEmpty: {
                    errorMessage: "color code field is Required",
                    negated: true,
                },
            },
        }),
    ];
};

export const statusUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("Status Id is required"),
        checkSchema({
            name: {
                isEmpty: {
                    errorMessage: "Status field is Required",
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
                optional: { options: { nullable: true } },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
            },
            colorCode: {
                isEmpty: {
                    errorMessage: "Color code field is Required",
                    negated: true,
                },
                optional: { options: { nullable: true } },
            },
        }),
    ];
};

/**
 * validate create/update status domain
 * @param data
 * @returns
 *
 */

export const validateStatustData = async (
    statusData: CreateStatusDto | UpdateStatusDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check status name existance
    let whereCondition: any = {
        [Op.and]: [
            { name: { [Op.eq]: statusData.name } },
            ...(("id" in statusData && [{ id: { [Op.ne]: statusData.id } }]) ||
                []),
            { deletedAt: { [Op.eq]: null } },
        ],
    };

    const duplicateStatusName = await findOne(
        "STATUS",
        whereCondition,
        options
    );
    if (duplicateStatusName) {
        return response(true, 422, "Status already exists");
    }
    return response(false, 200, "Valid status Data");
};
