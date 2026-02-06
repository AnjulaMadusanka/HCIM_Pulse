import { body, param, ValidationChain } from "express-validator";

export const groupCreateRules = (): Array<ValidationChain> => [
    body("name").isLength({ min: 1 }).withMessage("Name must be specified."),
    body("description")
        .isLength({ min: 1 })
        .withMessage("Last name must be specified."),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("Group active status is mandatory."),
];

export const groupRetrieveRules = (): Array<ValidationChain> => [
    param("id")
        .optional()
        .isUUID(4)
        .withMessage("Id is required to get group."),
];

export const groupUpdateRules = (): Array<ValidationChain> => [
    param("id").isUUID(4).withMessage("Id is required to get group."),
    body("name")
        .optional()
        .isLength({ min: 1 })
        .withMessage("Name must be specified."),
    body("description")
        .optional()
        .isLength({ min: 1 })
        .withMessage("Description must be specified."),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("Group active status is mandatory."),
];
