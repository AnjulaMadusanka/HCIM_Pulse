import { Router } from "express";
import passport from "passport";
import { validate } from "validators";
import { EmployeeTypesController } from "controllers"

const router = Router();

/**
 * Employee types managing routes
 */

/**
 * @route GET/api/employee-types
 * @description get all employee type list
 * @params {}
 */
router.get(
    "/",
    passport.authenticate("jwt", { session: false}),
    validate,
    EmployeeTypesController.getAllEmployeTypes
);

export default router;