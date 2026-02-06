import { Router } from "express";
import passport from "passport";
import { validate, skillValidation } from "validators";
import { SkillController } from "controllers";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Skills management routes
 */

/**
 * @route POST/api/skills
 * @description add new skill
 */
router.post(
    '/',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["CREATE_SKILL"]),
    skillValidation.skillCreateRules(),
    validate,
    SkillController.createSkill

);

/**
 * @route GET/api/skills
 * @description get all skills
 */
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_SKILL"]),
    SkillController.getAllSkill

);

/**
 * @route DELETE /api/skills/:skillId
 * @description delete skill by skill id
 */
router.delete(
    '/:skillId',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_SKILL"]),
    skillValidation.skillDeleteRule(),
    validate,
    SkillController.deleteSkillById

);

/**
 * @route PUT /api/skills/:skillId
 * @description update skill by id
*/
router.put(
    '/:skillId',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_SKILL"]),
    skillValidation.skillUpdateRule(),
    validate,
    SkillController.updateSkillById
)


export default router;