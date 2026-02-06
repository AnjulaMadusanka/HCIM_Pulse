import { body } from "express-validator";

export const permissionModificationRules = (): Array<any> => {
    return [
        body("roleId").not().isEmpty().withMessage("roleId is required"),
        body("permissions").isArray(),
    ];
};

export const permissionRetrieveRules = (): any => {
    return [];
};

export const permissionUpdateRules = (): Array<any> => {
    return [
        body("id").not().isEmpty().withMessage("Id must be a valid one."),
        body("isAllowed").not().isEmpty().isBoolean(),
    ];
};

export const permissionCreateRules = (): Array<any> => {
    return [
        body("permissionId")
            .not()
            .isEmpty()
            .withMessage("permissionId must be a valid one."),
        body("roleId")
            .not()
            .isEmpty()
            .withMessage("roleId must be a valid one."),
    ];
};
