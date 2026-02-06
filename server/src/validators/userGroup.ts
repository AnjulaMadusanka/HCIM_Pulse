import { body, param, ValidationChain } from "express-validator";

export const modifyUsersInGroupRules = (): Array<ValidationChain> => [
    body("groupId").not().isEmpty().withMessage("roleId is required"),
    body("userIds").isArray(),
];

export const getUsersInGroupRules = (): Array<ValidationChain> => [
    param("groupId")
        .isUUID(4)
        .withMessage("Group id is required to get users of the group."),
];
