import { DivisionController } from "controllers";
import { Router } from "express";
import { grantAccess } from "middleware/accessControl";
import passport from "passport";

const router = Router();

/**
 * @route /api/divisions
 * @desc  Get Division
 */
router.get(
    '/divisions',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_DIVISION"]),
    DivisionController.getDivisionList
);

router.post(
    '/divisions',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["CREATE_DIVISION"]),
    DivisionController.createDivision
)

router.put(
    '/divisions/:id',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_DIVISION"]),
    DivisionController.updateDivision
)

router.delete(
    '/divisions/:id',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_DIVISION"]),
    DivisionController.deleteDivision
)


export default router;
