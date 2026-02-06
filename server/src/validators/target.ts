import { checkSchema, param } from "express-validator";
import { UpdateTargetDto, CreateTargetDto } from "modules/target/target.dto";
import { Response, response } from "helpers/apiResponse";
import { findOne } from "database";
import { Op } from "sequelize";
import { WhereOptions, FindOptions } from "sequelize/types";

/**
 * validate create/update TARGETS -domain level validation
 * @param targetData
 * @returns
 */
 export const validateTargetData = async (
    targetData: CreateTargetDto | UpdateTargetDto
): Promise<Response> => {

    const options: FindOptions = {
        limit:1,
        raw: true
    };
    //check target existance
    let whereCondition: WhereOptions = {
        [Op.and] : [
            { divisionId: { [Op.eq]: targetData.divisionId}},
            {date: {[Op.eq]: targetData.date}},
            ...("id" in targetData && [{ id: {[Op.ne]: targetData.id }}] || [])
        ]
    };
    const duplicateTarget = await findOne("TARGET", whereCondition, options);
    if (duplicateTarget) {
        return response(true, 422, "Target already exists");
    }
    return response( false, 200, "valid skill data")
};
/**
 * validation for request
 * @param
 * @returns
 *
 */

export const targetCreateRules = (): any => {
    return [
        checkSchema({
            divisionId: {
                isEmpty: {
                    errorMessage: "Division field is Required",
                    negated: true,
                },
                trim: true,
            },
            date: {
                isDecimal: {
                    errorMessage: "Invalid date format",
                },
            },
            value: {
                isDecimal: {
                    errorMessage: "Invalid target value",
                },
            },
        }),
    ];
};

export const targetUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("Target Id is required"),
        checkSchema({
            divisionId: {
                isEmpty: {
                    errorMessage: "Division field is Required",
                    negated: true,
                },
                trim: true,
                optional: { options: { nullable: true } },
            },
            date: {
                isDecimal: {
                    errorMessage: "Invalid date format",
                },
                optional: { options: { nullable: true } },
            },
            value: {
                isDecimal: {
                    errorMessage: "Invalid target value",
                },
                optional: { options: { nullable: true } },
            },
        }),
    ];
};

