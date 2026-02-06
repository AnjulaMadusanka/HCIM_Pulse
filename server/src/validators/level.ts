import { Response, response } from "helpers/apiResponse";
import { param, body, ValidationChain } from "express-validator";
import { LevelCreateDto, UpdateLevelDto } from "modules/level/level.dto";
import { Op } from "sequelize";
import { findOne } from "database";
import { WhereOptions, FindOptions } from "sequelize/types";
import { isEmpty } from "lodash";

/**
 * validate create/update level - domain level validation
 * @param levelData
 * @returns
 *
 */

export const validateLevelData = async (
    levelData: LevelCreateDto | UpdateLevelDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check level name existance
    let whereCondition: WhereOptions = {
        [Op.and]: [
            { name: { [Op.eq]: levelData.levelName } },
            { deletedAt: null },
            ...(("levelId" in levelData && [
                { id: { [Op.ne]: levelData.levelId } },
            ]) ||
                []),
        ],
    };
    const duplicateLevelName = await findOne("LEVEL", whereCondition, options);
    if (!isEmpty(duplicateLevelName)) {
        return response(true, 422, "Level already exists");
    }

    //check short name existance
    whereCondition = {
        [Op.and]: [
            { shortName: { [Op.eq]: levelData.shortName } },
            { deletedAt: null },
            ...(("levelId" in levelData && [
                { id: { [Op.ne]: levelData.levelId } },
            ]) ||
                []),
        ],
    };
    const duplicateShortName = await findOne("LEVEL", whereCondition, options);
    if (!isEmpty(duplicateShortName)) {
        return response(true, 422, "Short Name already exists");
    }
    return response(false, 200, "Valide level Data");
};
/**
 * validate request body
 * @returns
 */
export const levelCreationRule = (): Array<ValidationChain> => {
    return [
        body("levelName")
            .not()
            .isEmpty()
            .withMessage("Level name is mandatory."),
        body("shortName")
            .isLength({ max: 4 })
            .withMessage("Maximum character limit is 4"),
        body("shortName")
            .not()
            .isEmpty()
            .withMessage("Short name is mandatory."),
    ];
};

export const levelUpdateRule = (): Array<ValidationChain> => {
    return [
        param("levelId").exists().withMessage("level id should be existed"),
        param("levelId")
            .not()
            .isEmpty()
            .withMessage("level id should not be empty"),
        param("levelId").isUUID().withMessage("level id is in invalid format"),
    ];
};

export const levelDeleteRule = (): Array<ValidationChain> => {
    return [
        param("levelId").exists().withMessage("level id should be existed"),
        param("levelId")
            .not()
            .isEmpty()
            .withMessage("level id should not be empty"),
        param("levelId").isUUID().withMessage("level id is in invalid format"),
    ];
};
