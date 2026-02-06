import { Router } from "express";
import passport from "passport";

import { LeaveController } from "controllers";

import { validate, leaveValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Leaves Managing Routes
 */

/**
 * @route  POST /api/leaves/create
 * @description Crete Leave
 * @params {}
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    leaveValidation.leaveCreateRules(),
    validate,
    grantAccess(["CREATE_LEAVE"]),
    LeaveController.createLeave
);

/**
* @route PUT /api/leaves/:id
* @description Update Leave
* @params {}
  }
*/
router.put(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    leaveValidation.leaveUpdateRules(),
    validate,
    grantAccess("UPDATE_LEAVE"),
    LeaveController.updateLeaveById
);

/**
 * @route  GET /api/leaves
 * @description Returns all the leaves
 **/
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_LEAVE"]),
    LeaveController.getLeaves
);

/**
 * @route  DELETE /api/leaves/:id
 * @description Delete a leave with specific id
 **/
 router.delete(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_LEAVE"]),
    LeaveController.deleteLeaveById
);



export default router;
