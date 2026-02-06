import { Router } from "express";
import passport from "passport";

import { CompanyController } from "controllers";

import { validate, companyValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Company Managing Routes
 */

/**
 * @route  POST /api/company/configurations
 * @description Upsert Configurations
 * @params {}
 */
router.post(
    "/configurations",
    passport.authenticate("jwt", { session: false }),
    companyValidation.companyConfigurationCreateRules(),
    validate,
    grantAccess(["UPDATE_COMPANY_CONFIGURATIONS"]),
    CompanyController.upsertConfigurations
);


/**
 * @route  GET /api/company/configurations
 * @description Return configurations
 **/
router.get(
    "/configurations",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_COMPANY_CONFIGURATIONS"]),
    CompanyController.getConfigurations
);

/**
 * @route GET/api/company/configurations/all-countries
 * @description get all country list return by holidayAPI
 */
router.get(
    '/configurations/all-countries',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_COMPANY_CONFIGURATIONS"]),
    CompanyController.getHolidayAPICountryList
)



export default router;
