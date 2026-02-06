import { ValidationChain, body, param } from "express-validator";
import { Response, response } from "helpers/apiResponse";
import { SkillCreateDto, UpdateSkillDto } from "modules/skill/skill.dto";
import { findOne } from "database";
import { Op } from "sequelize";
import { isEmpty } from "lodash";
import { WhereOptions, FindOptions } from "sequelize/types";

/**
 * validate create/update skill -domain level validation
 * @param skillData
 * @returns
 */
export const validateSkillData = async (
    skillData: SkillCreateDto | UpdateSkillDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check skillname existance
    let whereCondition: WhereOptions = {
        [Op.and]: [
            { name: { [Op.eq]: skillData.skillName } },
            { deletedAt: null },
            ...(("skillId" in skillData && [
                { id: { [Op.ne]: skillData.skillId } },
            ]) ||
                []),
        ],
    };

    const duplicateSkillName = await findOne("SKILL", whereCondition, options);
    if (!isEmpty(duplicateSkillName)) {
        return response(true, 422, "Skill already exists");
    }
    return response(false, 200, "valid skill data");
};

export const skillCreateRules = (): Array<ValidationChain> => {
    return [
        body("skillName")
            .not()
            .isEmpty()
            .withMessage("Skill name is mandatory"),
    ];
};

export const skillDeleteRule = (): Array<ValidationChain> => {
    return [
        param("skillId").exists().withMessage("skill id should be existed."),
        param("skillId")
            .not()
            .isEmpty()
            .withMessage("skill id should not be empty."),
        param("skillId").isUUID().withMessage("skill id is in invalid format."),
    ];
};

export const skillUpdateRule = (): Array<ValidationChain> => {
    return [
        param("skillId").exists().withMessage("skill id should be existed"),
        param("skillId")
            .not()
            .isEmpty()
            .withMessage("skill id should not be empty"),
        param("skillId").isUUID().withMessage("skill id is in invalid format"),
        // body("skillName")
        //     .not()
        //     .isEmpty()
        //     .withMessage("Skill name is mandatory."),
    ];
};
