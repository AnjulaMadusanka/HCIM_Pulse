import { Router } from "express";
import passport from "passport";

import { StatusController } from "controllers";

import { validate, statusValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Status Managing Routes
 */

/**
 * @route  POST /api/status/create
 * @description Crete Status
 * @params {}
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    statusValidation.statusCreateRules(),
    validate,
    grantAccess(["CREATE_STATUS"]),
    StatusController.createStatus
);

/**
* @route PUT /api/status/:id
* @description Update Status
* @params {}
  }
*/
router.put(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    statusValidation.statusUpdateRules(),
    validate,
    grantAccess("UPDATE_STATUS"),
    StatusController.updateStatusById
);

/**
 * @route  GET /api/status/:id
 * @description Returns the status with specific id
 **/
router.get(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_STATUS"]),
    StatusController.getStatusById
);

/**
 * @route  GET /api/status
 * @description Returns all the status
 **/
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_STATUS"]),
    StatusController.getStatusList
);

/**
 * @route  DELETE /api/status/:id
 * @description Delete a status with specific id
 **/
 router.delete(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_STATUS"]),
    StatusController.deleteStatusById
);



export default router;
