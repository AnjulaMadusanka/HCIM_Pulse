import { Router } from "express";
import passport from "passport";
import { ReportController } from "controllers";

const router = Router();

/**
 * Dashboard report routes
 */

/**
 * @route  GET /api/reports/resources/utilization
 * @description get resources utilization data
 */
router.get(
    "/resources/utilization",
    passport.authenticate("jwt", { session: false }),
    ReportController.getResourcesUtilizationData
);

/**
 * @route GET/api/reports/resources/skills-available
 * @description get number of resources under each skill
 * that has not been assigned to a job
 */
router.get(
    "/resources/skills-available",
    passport.authenticate("jwt", { session: false }),
    ReportController.getResourcesAvailableSkills
);

/**
 * @route GET/api/reports/resources/divisions-available
 * @description get level-wise number of resources that have not
 * been assigned to a job under each division
 */
router.get(
    "/resources/divisions-available",
    passport.authenticate("jwt", { session: false }),
    ReportController.getAvailableDivisionResources
);

/**
 * @route GET/api/reports/resources/levels-available
 *  Number of employees that have not been assigned to a job under each level
 */
router.get(
    "/resources/levels-available",
    passport.authenticate("jwt", { session: false }),
    ReportController.getAvailableLevelResources
);

/***
 * @route GET/api/reports/resources/available-future
 *job assigned resources availble in future (in next month/ in next 2 month)
 */
router.get(
    `/resources/available-future`,
    passport.authenticate("jwt", { session: false }),
    ReportController.getFutureAvailableResources
);
/**
 * @route GET/api/reports/financial/revenue-target
 * get monthly revenue vs target data
 */
router.get(
    "/financial/revenue-target",
    passport.authenticate("jwt", { session: false }),
    ReportController.getRevenueTargetData
);

/**
 * @route GET/api/reports/financial/division-average-rate
 * get average rate of a resource from all the resources in each division
 */
router.get(
    `/financial/division-average-rate`,
    passport.authenticate("jwt", { session: false }),
    ReportController.getDivisionWiseAveragreRate
);

/**
 * @route GET/api/reports/financial/level-average-rate
 * get average rate of all the enployeesin each division for each level
 */
router.get(
    "/financial/level-average-rate",
    passport.authenticate("jwt", { session: false }),
    ReportController.getLevelBasedAvgRate
);
/***
 * @route GET/api/reports/resources/timeline
 * resource timeline data
 */
router.get(
    `/resources/timeline`,
    passport.authenticate("jwt", { session: false }),
    ReportController.getResourceTimeline
);
/**
 * @router GET/api/resources/job-data
 * @description get resource job data
 */
 router.get(
    '/resources/job-data',
    passport.authenticate("jwt", { session: false }),
    // resourceValidation.getResourceDataByIdRule(),
    // validate,
    ReportController.getAvailableDataById
);
/**
 * @route GET/api/reports/financial/revenue-prediction
 * @description get financial report revenue prediction report data
 */
router.get(
    '/financial/revenue-prediction',
    passport.authenticate("jwt", { session: false}),
    ReportController.getRevenuePredictionData
);

/**
 * @route POST/api/reports/export
 * @description export reports
 */
router.post(
    '/export',
    passport.authenticate("jwt", { session: false }),
    ReportController.exportReport
);

/**
 * @route GET/api/reports/project-cost/charts/revenue-cost
 * @description get cost vs revenue graph data for the project cost report graph
 */
router.get(
    '/project-cost/charts/revenue-cost',
    passport.authenticate("jwt", { session: false }),
    ReportController.getRevenueCostGraphData,
);

export default router;
