import { Router } from "express";
import passport from "passport";
import { ResourceController } from "controllers";
import { resourceValidation, validate } from "validators";
import multer from "multer";
import { grantAccess } from "../../middleware/accessControl";

const upload = multer({ dest: '/tmp/' });
const router = Router();

/**
 * Resource management routes
 */

/**
 * @route POST/api/resoucres
 * @description create new resource
 */
router.post(
    '/',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["CREATE_RESOURCE"]),
    resourceValidation.createResourceRule(),
    validate,
    ResourceController.createResource

);

/**
 * @route GET/api/resources
 * @description get all resources
 */
router.get(
    "/",
    passport.authenticate('jwt', { session: false }),
    grantAccess(["READ_RESOURCE"]),
    ResourceController.getAllResources

);

/**
 * @route DELETE/api/resources/:resourceId
 * @description delete resource by id
 */
router.delete(
    '/:resourceId',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_RESOURCE"]),
    resourceValidation.resourceDeleteRule(),
    validate,
    ResourceController.deleteResourceById
);

/**
 * @route PUT /api/resources/:resourceId
 * @description update resource by id
 */
router.put(
    '/:resourceId',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_RESOURCE"]),
    // resourceValidation.resourceUpdateRule(),
    // validate,
    ResourceController.updateResourceById
);

/**
 * @router POST /api/resources/tag-resources
 * @description tag resources
 */
router.post(
    '/tag-resources',
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_RESOURCE"]),
    ResourceController.tagResources
)

// /**
//  * @route GET/api/resoures/leaves
//  * @description  get resource leaves
//  */
//  router.get(
//     '/leaves',
//     passport.authenticate("jwt", { session: false }),
//     ResourceController.getResourceLeaves
// );

/**
 * @route GET/api/resoucres/availability
 * @description
 */
 router.get(
    '/availability',
    passport.authenticate("jwt", { session: false }),
    ResourceController.getResourceAvailabilty
);

/**
 * @route GET/api/resoucres/:id
 * @description  get resource by id
 */
 router.get(
    '/:id',
    passport.authenticate("jwt", { session: false }),
    ResourceController.getResourceById
);

/**
 * @route POST/api/resources/bulk-upload
 * @description upload multiple resources via .csv
 */
router.post(
    '/bulk-upload',
    passport.authenticate("jwt", { session: false }),
    upload.single("file"),
    ResourceController.bulkUpload
);

/**
 * @route POST/api/resources/validate-save-data
 * @description validate email and contact no
 */
 router.post(
    '/validate-save-data',
    passport.authenticate("jwt", { session: false }),
    ResourceController.validateSaveData
);


export default router;
