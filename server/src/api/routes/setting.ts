/* TODO: need to seed ACL rules */

import { Router } from "express";
import passport from "passport";
// import { grantAccess } from "../../middleware/accessControl";
import multer from "multer";
import { storageEngine } from "util/FileStorage";

const upload = multer({ storage: storageEngine });
import { SettingController } from "controllers";

const router = Router();

router.post(
    "/theme/settings",
    passport.authenticate("jwt", { session: false }),
    // grantAccess(["CREATE_JOB"]),
    SettingController.updateSettings
);

router.post(
    "/theme/static-img/logos",
    passport.authenticate("jwt", { session: false }),
    // grantAccess(["CREATE_JOB"]),
    upload.single("file"),
    SettingController.uploadImage
);

router.post(
    "/settings/static-file/privacy-policy",
    passport.authenticate("jwt", { session: false }),
    // grantAccess(["CREATE_JOB"]),
    upload.single("file"),
    SettingController.uploadHTMLFile
);

export default router;
