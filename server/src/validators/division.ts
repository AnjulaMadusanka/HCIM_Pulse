import { Response, response } from "helpers/apiResponse";
import {
    CreateDivisionDto,
    UpdateDivisionDto,
} from "modules/division/division.dto";
import { findOne } from "database";
import { Op } from "sequelize";
import { isEmpty } from "lodash";
import { WhereOptions, FindOptions } from "sequelize/types";

/**
 * validate create/update division -domain level validation
 * @param divisionData
 * @returns
 */
export const validateDivisionData = async (
    divisionData: CreateDivisionDto | UpdateDivisionDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check skillname existance
    let whereCondition: WhereOptions = {
        [Op.and]: [
            { name: { [Op.eq]: divisionData.name } },
            ...(("id" in divisionData && [
                { id: { [Op.ne]: divisionData.id } },
            ]) ||
                []),
            { deletedAt: null },
        ],
    };

    const duplicateDivisionName = await findOne(
        "DIVISION",
        whereCondition,
        options
    );
    if (!isEmpty(duplicateDivisionName)) {
        return response(true, 422, "Division already exists");
    }
    return response(false, 200, "Division Inserted Successfully");
};
