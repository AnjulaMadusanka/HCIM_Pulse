import { Router } from "express";
import passport from "passport";

import { TargetController } from "controllers";

import { validate, targetValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * targets Managing Routes
 */

/**
 * @route  POST /api/targets/create
 * @description Crete Target
 * @params {}
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    targetValidation.targetCreateRules(),
    validate,
    grantAccess(["CREATE_TARGET"]),
    TargetController.createTarget
);

/**
* @route PUT /api/targets/:id
* @description Update Target
* @params {}
  }
*/
router.put(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    targetValidation.targetUpdateRules(),
    validate,
    grantAccess("UPDATE_TARGET"),
    TargetController.updateTargetById
);

/**
 * @route  GET /api/targets
 * @description Returns all the targets
 **/
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_TARGET"]),
    TargetController.getTargets
);

/**
 * @route  DELETE /api/targets/:id
 * @description Delete a target with specific id
 **/
 router.delete(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_TARGET"]),
    TargetController.deleteTargetById
);



export default router;
