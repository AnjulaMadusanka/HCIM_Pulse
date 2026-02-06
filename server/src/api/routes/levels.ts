/* TODO: need to seed ACL rules */

import { Router } from "express";
import passport from "passport";
import { validate, levelValidation } from "validators";
import { LevelController } from "controllers";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Admin Level management routes
 */

/**
 * @route POST /api/levels
 * @description create levels
 */

router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["CREATE_LEAVE"]),
    levelValidation.levelCreationRule(),
    validate,
    LevelController.createLevel
);

/**
 * @route PUT /api/levels/:levelId/
 * @description update level by id
 */
router.put(
    "/:levelId",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_LEAVE"]),
    levelValidation.levelUpdateRule(),
    validate,
    LevelController.updateLevel
);

/**
 * @route DELETE /api/levels/:levelId
 * @description deleted level by id
 */
router.delete(
    "/:levelId",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_LEAVE"]),
    levelValidation.levelDeleteRule(),
    validate,
    LevelController.deleteLevelById
);

/**
 * @route GET /api/levels
 * @description get all levels
 */
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_LEAVE"]),
    LevelController.getAllLevels
);
export default router;
