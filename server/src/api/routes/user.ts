import { Router } from "express";
import passport from "passport";

import { UserController, RoleController } from "controllers";

import { validate, userValidation } from "validators";
import { grantAccess } from "../../middleware/accessControl";

import multer from "multer";
import { storageEngine } from "util/FileStorage";

const upload = multer({ storage: storageEngine });
const router = Router();

/**
 * User Account Managing Routes
 */

/**
 * @route  POST /api/users/create
 * @description Crete User
 * @params { user : { email: "user@timetracker.com", password: "user@123", firstName: "tracker user", lastName: "user "}
 */
router.post(
    "/users",
    passport.authenticate("jwt", { session: false }),
    userValidation.userCreateRules(),
    validate,
    grantAccess(["CREATE_USER"]),
    UserController.createUser
);

/**
* @route PUT /api/users/:id
* @description Update User
* @params { user : { username: "user", email: "user@tracker.com", fullName: "tracker user"}
  }
*/
router.put(
    "/users/:id",
    passport.authenticate("jwt", { session: false }),
    userValidation.userUpdateRules(),
    validate,
    grantAccess("UPDATE_USER"),
    UserController.updateUserById
);

/**
 * @route  GET /api/users/:id
 * @description Returns the user with specific id
 **/
router.get(
    "/users/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_PROFILE"]),
    UserController.getUserById
);

/**
 * @route  GET /api/users
 * @description Returns all the users in the system
 **/
router.get(
    "/users",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_USER"]),
    UserController.getUsers
);

/**
 * @route PATCH /api/users/:id/change-password
 * @description Reset password
 * @params { user : { currentPassword: "", newPassword: "" }
  }
*/
router.patch(
    "/users/:id/change-password/",
    passport.authenticate("jwt", { session: false }),
    grantAccess("user_changepassword"),
    UserController.changePassword
);

/**
* @route PATCH /api/users/:id/change-initial-password
* @description change initial password for web, isClientActive set true
* @params { newPassword: "" }
  }
*/
router.patch(
    "/users/:id/change-initial-password/",
    passport.authenticate("jwt", { session: false }),
    grantAccess("user_changepassword"),
    UserController.changeInitialPassword
);

/**
 * Role routes
 */

/**
 * @route GET /api/roles
 * @description get all roles
 */
router.get(
    "/roles",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_ROLE"]),
    RoleController.getRoles
);
/**
 * @route GET /api/roles
 * @description get all roles
 */
router.get(
    "/role-list",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["READ_ROLE_LIST"]),
    RoleController.getRoleList
);

/**
 * @route POST /api/roles
 * @description create role
 */
router.post(
    "/roles",
    passport.authenticate("jwt", { session: false }),
    userValidation.roleCreateRules(),
    validate,
    grantAccess(["READ_ROLE"]),
    RoleController.createRoles
);

/**
 * @route PUT /api/roles/:id
 * @description update  role
 */
router.put(
    "/roles/:id",
    passport.authenticate("jwt", { session: false }),
    userValidation.roleUpdateRules(),
    validate,
    grantAccess(["READ_ROLE"]),
    RoleController.upadateRoles
);

//view user profile route
router.get(
    "/user/profile",
    passport.authenticate("jwt", { session: false }),
    // userValidation.userProfileViewRule(),
    // validate,
    grantAccess(["READ_PROFILE"]),
    UserController.getUserProfile
);

router.patch(
    "/user/profile",
    passport.authenticate("jwt", { session: false }),
    // userValidation.userProfileUpdateRule(),
    // validate,
    grantAccess(["UPDATE_PROFILE"]),
    UserController.updateUserProfile
);

/**
 * @route  GET /api/users/:id
 * @description this route is used to read a users profile image
 **/
router.get(
    "/user/profile-pic",
    passport.authenticate("jwt", { session: false }),
    // userValidation.userProfileViewRule(),
    // validate,
    grantAccess(["READ_PROFILE"]),
    UserController.getUserProfileImage
);

/**
 * @route  PATCH /api/users/:id
 * @description this route is used to update a users profile image
 **/
router.patch(
    "/user/profile-pic",
    passport.authenticate("jwt", { session: false }),
    // userValidation.userProfileUpdateRule(),
    // validate,
    upload.single("file"),
    grantAccess(["UPDATE_PROFILE"]),
    UserController.updateUserProfileImage
);

/**
 * @route  PATCH /api/check-email/:email
 * @description this route is used to check email is already taken or not
 **/
router.get(
    "/check-email/:email",
    passport.authenticate("jwt", { session: false }),
    userValidation.userCheckEmailRule(),
    validate,
    grantAccess(["READ_USER"]),
    UserController.checkUserEmail
);

/**
* @route DELETE /api/users/:id
* @description Update User
* @params {}
  }
*/
router.delete(
    "/users/:id",
    passport.authenticate("jwt", { session: false }),
    grantAccess("DELETE_USER"),
    UserController.deleteUserById
);

export default router;
