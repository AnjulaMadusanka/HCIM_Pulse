import { Router } from "express";
// TODO: Must add validation
import passport from "passport";
import { PermissionController } from "controllers";

import { validate, permissionValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/**
 * @route PATCH /api/permission
 * @description Modify the exsiting permissions based on the roleId's
 * @body {
 *  "roleId": "8890e4a5-8355-492b-a7d7-d734c5d4f55d",
 *  "permissions": ["498f23ae-27ef-4682-8252-9182a56820a2"]
 * }
 */
router.patch(
    "/permission",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionModificationRules(),
    validate,
    grantAccess("UPDATE_PERMISSION"),
    PermissionController.modifyPermissions
);

/**
 * @route GET /api/permission/:roleId?
 * @description Retrieve permissions either based on roleId or get all permissions and associated id's.
 * @params roleId = "8890e4a5-8355-492b-a7d7-d734c5d4f55d"
 */
router.get(
    "/permission/:roleId?",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionRetrieveRules(),
    validate,
    grantAccess("READ_PERMISSION"),
    PermissionController.readPermissions
);

/**
 * @route GET /api/role-permission/:roleId?
 * @description Retrieve Role has permissions either based on roleId  .
 * @params roleId = "uuid(4)"
 */

router.get(
    "/role-permission/:roleId?",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionRetrieveRules(),
    validate,
    grantAccess("READ_PERMISSION"),
    PermissionController.getRoleHasPermissions
);

/**
 * @route GET /api/permission
 * @description get all permissions .
 */

router.get(
    "/permission-list",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionRetrieveRules(),
    validate,
    grantAccess("READ_PERMISSION"),
    PermissionController.getPermissions
);

/**
 * @route PATCH /api/role-permission
 * @description Update the exsiting role has permissions
 * @body {
 *  "id": "uuid4",
 *  "isAllowed": true
 * }
 */

router.patch(
    "/role-permission",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionUpdateRules(),
    validate,
    grantAccess("UPDATE_PERMISSION"),
    PermissionController.updateRoleHasPermission
);

/**
 * @route POST /api/role-permission
 * @description Create the new role has permissions
 * @body {
 *  "permissionId": "uuid4",
 *  "roleId": "uuid4"
 * }
 */

router.post(
    "/role-permission",
    passport.authenticate("jwt", { session: false }),
    permissionValidation.permissionCreateRules(),
    validate,
    grantAccess("CREATE_PERMISSION"),
    PermissionController.createRoleHasPermission
);

export default router;
