import { Router } from "express";
import passport from "passport";

import { JobController } from "controllers";

import { validate, jobValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * Job Managing Routes
 */

/**
 * @route  POST /api/jobs/create
 * @description Crete Job
 * @params {}
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    jobValidation.jobCreateRules(),
    validate,
    grantAccess(["CREATE_JOB"]),
    JobController.createJob
);

/**
* @route PUT /api/jobs/:id
* @description Update Job
* @params {}
  }
*/
router.put(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    jobValidation.jobUpdateRules(),
    validate,
    grantAccess("UPDATE_JOB"),
    JobController.updateJobById
);

/**
 * @route  GET /api/jobs/:id
 * @description Returns the job with specific id
 **/
router.get(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_JOB"]),
    JobController.getJobById
);

/**
 * @route  GET /api/jobs
 * @description Returns all the job
 **/
router.get(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_JOB"]),
    JobController.getJobList
);

/**
 * @route  DELETE /api/jobs/:id
 * @description Delete a job with specific id
 **/
 router.delete(
    "/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_JOB"]),
    JobController.deleteJobById
);



export default router;
