import { Router } from "express";
import passport from "passport";

import { AuthController } from "controllers";
import { userValidation, validate } from "validators";
import { grantAccess } from "../../middleware/accessControl";

const router = Router();

/*******************************************
 * Todo-roll base authenticaton need to fixed
 *******************************************/

/**
 * @route   POST api/login
 * @desc    Login User / Returning JWT Token (secured cookie)
 */
router.post(
    "/login",
    userValidation.userAuthRules(),
    validate,
    AuthController.login
);

// /**
//  * @route   POST api/refresh-token
//  * @desc    Refresh token
//  */
router.post(
    "/refresh-token",
    // passport.authenticate("jwt", { session: false }),
    AuthController.refreshToken
);

/**
 * @route   POST api/logout
 * @desc    logout User / Clear cookies
 */
router.post(
    "/logout",
    passport.authenticate("jwt", { session: false }),
    AuthController.logout
);

/**
 * @route   POST api/register
 * @desc    Sign Up User
 */
router.post(
    "/signup",
    passport.authenticate("jwt", { session: false }),
    userValidation.userSignUpRules(),
    validate,
    grantAccess(["CREATE_ROLE"]),
    AuthController.signUp
);

/**
 * @route Post /api/forgot-password
 * @description Frogor password - generate reset password link and send email
 * @params { user : { email: "" } }
 */
router.post("/forgot-password", AuthController.forgotPassword);

/**
* @route Post /api/reset-password
* @description change password
* @params { user: { userId: "", newpassword: "", confrimPassword: "",}
  }
*/
router.patch("/reset-password", AuthController.resetPassword);

export default router;
