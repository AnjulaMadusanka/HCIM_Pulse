import { ValidationChain, checkSchema, body, param } from "express-validator";
import {
    CreateResourceDto,
    UpdateResourceDto,
} from "../modules/resource/resource.dto";
import { Op } from "sequelize";
import { findOne } from "database";
import { WhereOptions, FindOptions } from "sequelize/types";
import { isEmpty } from "lodash";
import { Response, response } from "helpers/apiResponse";

/***
 * validate create/update resource - domain level validation
 * @param resourceData
 * @returns
 * */
export const validateResourceData = async (
    resourceData: CreateResourceDto | UpdateResourceDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check level existance
    let whereCondition: WhereOptions = {
        [Op.and]: [{ id: { [Op.eq]: resourceData.levelId } }],
    };

    const level = await findOne("LEVEL", whereCondition, options);

    if (isEmpty(level)) {
        return response(true, 422, "Level does not exists");
    }

    //check division existance
    whereCondition = {
        [Op.and]: [
            { id: { [Op.eq]: resourceData.divisionId }, deletedAt: null },
        ],
    };

    const division = await findOne("DIVISION", whereCondition, options);

    if (isEmpty(division)) {
        return response(true, 422, "Division does not exists");
    }

    // check email address
    whereCondition = {
        [Op.and]: [
            { email: { [Op.eq]: resourceData.email } },
            ...(("resourceId" in resourceData && [
                { id: { [Op.ne]: resourceData.resourceId } },
            ]) ||
                []),
            { deletedAt: { [Op.eq]: null } },
        ],
    };

    const email = await findOne("RESOURCE", whereCondition, options);
    if (!isEmpty(email)) {
        return response(true, 422, "Email already exists");
    }

    //check phone number
    if (resourceData.phoneNo) {
        whereCondition = {
            [Op.and]: [
                { phoneNo: { [Op.eq]: resourceData.phoneNo } },
                ...(("resourceId" in resourceData && [
                    { id: { [Op.ne]: resourceData.resourceId } },
                ]) ||
                    []),
                { deletedAt: { [Op.eq]: null } },
                { phoneNo: { [Op.ne]: null } },
            ],
        };
        const phoneNo = await findOne("RESOURCE", whereCondition, options);
        if (!isEmpty(phoneNo)) {
            return response(true, 422, "Phone number already exists");
        }
    }

    return response(false, 200, "Valide resource data");
};

/***
 * validate by field
 * @param {field, value}
 * @returns
 * */
export const validateResourceDataByField = async (
    field: any,
    value: any,
    resourceId: any
): Promise<boolean> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };

    if (field === "email") {
        // check email address when creating
        let whereCondition: WhereOptions = {
            [Op.and]: [
                { email: { [Op.eq]: value } },
                { deletedAt: { [Op.eq]: null } },
            ],
        };
        // check email address when updating
        if (resourceId) {
            whereCondition = {
                [Op.and]: [
                    { id: { [Op.ne]: resourceId } },
                    { email: { [Op.eq]: value } },
                    { deletedAt: { [Op.eq]: null } },
                ],
            };
        }

        const result = await findOne("RESOURCE", whereCondition, options);
        if (result) {
            return true;
        }
    }

    if (field === "phoneNo") {
         //check phone number when creatign resource
        let whereCondition: WhereOptions = {
            [Op.and]: [
                { phoneNo: { [Op.eq]: value } },
                { deletedAt: { [Op.eq]: null } },
                { phoneNo: { [Op.ne]: null } },
            ],
        };
        // check phone number when updating resource
        if(resourceId) {
            whereCondition =  {
                [Op.and]: [
                    { id: { [Op.ne]: resourceId } },
                    { phoneNo: { [Op.eq]: value } },
                    { deletedAt: { [Op.eq]: null } },
                    { phoneNo: { [Op.ne]: null } },
                ],
            }
        }

        const phoneNo = await findOne("RESOURCE", whereCondition, options);
        if (phoneNo) {
            return true;
        }
    }

    return false;
};

export const createResourceRule = (): Array<ValidationChain | any> => {
    return [
        body("name").not().isEmpty().withMessage("Resource name is mandatory."),
        body("divisionId")
            .not()
            .isEmpty()
            .withMessage("division id should not be empty."),
        body("divisionId")
            .isUUID()
            .withMessage("division id is in invalide format."),
        body("levelId")
            .not()
            .isEmpty()
            .withMessage("level id should not be empty."),
        body("levelId").isUUID().withMessage("level id is in invalide format."),
        body("email").trim().escape(),
        checkSchema({
            email: {
                isEmail: {
                    errorMessage: "Invalid email address",
                },
            },
        }),
        body("employeeTypeId")
            .isUUID()
            .withMessage("employee type id is in invalide format"),
        body("employeeTypeId")
            .not()
            .isEmpty()
            .withMessage("employee type id should not be empty"),
        body("shore")
            .not()
            .isEmpty()
            .withMessage("Onshore/Offshore is mandatory."),
    ];
};

export const resourceDeleteRule = (): Array<ValidationChain> => {
    return [
        param("resourceId")
            .exists()
            .withMessage("resource id should be existed."),
        param("resourceId")
            .not()
            .isEmpty()
            .withMessage("resource id should not be empty."),
    ];
};

export const resourceUpdateRule = (): Array<ValidationChain | any> => {
    return [
        param("resourceId")
            .exists()
            .withMessage("resource id should be existed."),
        param("resourceId")
            .not()
            .isEmpty()
            .withMessage("resource id should not be empty."),
        body("resourceName")
            .not()
            .isEmpty()
            .withMessage("Resource name is mandatory."),
        body("divisionId")
            .not()
            .isEmpty()
            .withMessage("division id should not be empty."),
        body("divisionId")
            .isUUID()
            .withMessage("division id is in invalide format."),
        body("levelId")
            .not()
            .isEmpty()
            .withMessage("level id should not be empty."),
        body("levelId").isUUID().withMessage("level id is in invalide format."),
        body("phoneNo")
            .isLength({ max: 15 })
            .withMessage("Maximum number length is 15"),
        body("email").trim().escape(),
        checkSchema({
            email: {
                isEmail: {
                    errorMessage: "Invalid email address",
                },
            },
        }),
    ];
};

export const resourceTagsUpdateRule = (): Array<ValidationChain | any> => {
    return [
        param("resourceId")
            .exists()
            .withMessage("resource id should be existed"),
        param("resourceId")
            .not()
            .isEmpty()
            .withMessage("resource id should not be empty"),
        param("resourceId")
            .isUUID()
            .withMessage("resource id is in invalid format"),
    ];
};
export const getResourceDataByIdRule = (): Array<ValidationChain> => {
    return [
        body("id").exists().withMessage("level id should be existed"),
        body("id").not().isEmpty().withMessage("level id should not be empty"),
        body("id").isUUID().withMessage("level id is in invalid format"),
    ];
};
