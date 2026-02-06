import { Request, Response, NextFunction } from "express";
import { validationResult, ValidationError } from "express-validator";

import { validationError } from "helpers/apiResponse";

/**
 * Return validation result as response
 */
export const validate = (
    req: Request,
    res: Response,
    next: NextFunction
): Response | void => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }
    const extractedErrors: Array<object> = [];
    errors
        .array()
        .map((err: ValidationError) =>
            extractedErrors.push({ [err.param]: err.msg })
        );
    return validationError(res, extractedErrors, {});
};

export * as userValidation from "./user";
export * as permissionValidation from "./permission";
export * as holidayValidation from "./holiday";
export * as groupValidation from "./group";
export * as userGroupValidation from "./userGroup";
export * as skillValidation from "./skill";
export * as levelValidation from "./level";
export * as clientValidation from "./client";
export * as resourceValidation from "./resource";
export * as statusValidation from "./status";
export * as companyValidation from "./company";
export * as targetValidation from "./target";
export * as jobValidation from "./job";
export * as leaveValidation from "./leave";
export * as divisionValidation from "./division";
