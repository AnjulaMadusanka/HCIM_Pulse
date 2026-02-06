import { Router } from "express";
import passport from "passport";

import { HolidayController } from "controllers";

import { validate, holidayValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Holidays Managing Routes
 */

/**
 * @route  POST /api/holidays/create
 * @description Crete Holiday
 * @params {}
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    holidayValidation.holidayCreateRules(),
    validate,
    // grantAccess(["CREATE_HOLIDAY"]),
    HolidayController.createHoliday
);

/**
* @route PUT /api/holidays/:id
* @description Update Holiday
* @params {}
  }
*/
router.put(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    holidayValidation.holidayUpdateRules(),
    validate,
    grantAccess("UPDATE_HOLIDAY"),
    HolidayController.updateHolidayById
);

/**
 * @route  GET /api/holidyas/:id
 * @description Returns the holiday with specific id
 **/
router.get(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_HOLIDAY"]),
    HolidayController.getHolidayById
);

/**
 * @route  GET /api/holidays
 * @description Returns all the holidays
 **/
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_HOLIDAY"]),
    HolidayController.getHolidays
);

/**
 * @route  DELETE /api/holidyas/:id
 * @description Delete a holiday with specific id
 **/
 router.delete(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_HOLIDAY"]),
    HolidayController.deleteHolidayById
);



export default router;
