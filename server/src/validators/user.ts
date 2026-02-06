import { findOne } from "database";
import { body, checkSchema, param, query } from "express-validator";
import { Response, response } from "helpers/apiResponse";
import { Op } from "sequelize";
import { FindOptions, WhereOptions } from "sequelize/types";

// TODO: Enforce typesafety

export const userCreateRules = (): any => {
    return [
        body("email").trim().escape(),
        checkSchema({
            email: {
                isEmail: {
                    errorMessage: "Invalid email address",
                },
            },
            firstName: {
                isEmpty: {
                    errorMessage: "First Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 25,
                    },
                },
            },
            lastName: {
                isEmpty: {
                    errorMessage: "Last Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 25,
                    },
                },
            },
        }),
    ];
};

export const userUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("User Id is required"),
        body("email").trim().escape(),
        checkSchema({
            // email: {
            //     isEmail: {
            //         errorMessage: "Invalid email address",
            //     },
            // },
            firstName: {
                isEmpty: {
                    errorMessage: "First Name field is Required",
                    negated: true,
                },
                isLength: {
                    options: {
                        min: 1,
                        max: 25,
                    },
                },
                optional: { options: { nullable: true } },
            },
            lastName: {
                isEmpty: {
                    errorMessage: "Last Name field is Required",
                    negated: true,
                },
                isLength: {
                    options: {
                        min: 1,
                        max: 25,
                    },
                },
                optional: { options: { nullable: true } },
            },
        }),
    ];
};

export const userImageUpdateRule = (): any => {
    return [param("id").not().isEmpty().withMessage("User Id is required")];
};

export const userAuthRules = (): any => {
    return [
        body("email").trim().escape(),
        checkSchema({
            email: {
                isEmail: {
                    errorMessage: "Invalid email address",
                },
            },
            password: {
                isEmpty: {
                    errorMessage: "Password field is required",
                    negated: true,
                },
            },
        }),
    ];
};

export const userSignUpRules = (): any => {
    return [
        body("email").trim().escape(),
        checkSchema({
            email: {
                isEmail: {
                    errorMessage: "Invalid email address",
                },
            },
            firstName: {
                isEmpty: {
                    errorMessage: "First Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 3,
                        max: 25,
                    },
                },
            },
            lastName: {
                isEmpty: {
                    errorMessage: "Last Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 25,
                    },
                },
            },
            roleId: {
                isEmpty: {
                    errorMessage: "Role is Required",
                    negated: true,
                },
            },
            mobileNumber: {
                isEmpty: {
                    errorMessage: "Mobile number is Required",
                    negated: true,
                },
            },
        }),
    ];
};

export const userCompanyGetRules = (): any => {
    return [query("ownerId").exists().withMessage("Must have an owner id")];
};

export const userProfileViewRule = (): any => {
    return [param("id").not().isEmpty().withMessage("User Id is required")];
};

export const userProfileUpdateRule = () => {
    return [param("id").not().isEmpty().withMessage("User Id is required")];
};

export const userCheckEmailRule = (): any => {
    return [param("email").not().isEmpty().isEmail()];
};

export const roleCreateRules = (): any => {
    return [
        checkSchema({
            name: {
                isEmpty: {
                    errorMessage: "Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
            description: {
                isEmpty: {
                    errorMessage: "Description field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
            type: {
                isEmpty: {
                    errorMessage: "Role Type field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
        }),
    ];
};

export const roleUpdateRules = (): any => {
    return [
        param("id").not().isEmpty().withMessage("Role Id is required"),
        checkSchema({
            name: {
                isEmpty: {
                    errorMessage: "Name field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
            description: {
                isEmpty: {
                    errorMessage: "Description field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
            type: {
                isEmpty: {
                    errorMessage: "Role Type field is Required",
                    negated: true,
                },
                trim: true,
                isLength: {
                    options: {
                        min: 1,
                        max: 100,
                    },
                },
            },
        }),
    ];
};

/**
 * validate create/update User -domain level validation
 * @param userData
 * @returns
 */
export const validateUserData = async (userData: any): Promise<Response> => {
    //check email unique
    const { email } = userData;

    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    // //check user name existance
    // let userNameCondition: WhereOptions = {
    //     [Op.and]: [
    //         where(fn("CONCAT", col("first_name"), " ", col("last_name")), {
    //             like: `%${firstName} ${lastName}%`,
    //         }),
    //         ...(("id" in userData && [{ id: { [Op.ne]: userData?.id } }]) ||
    //             []),
    //     ],
    // };
    // const duplicateUserName = await findOne("USER", userNameCondition, options);
    // if (duplicateUserName) {
    //     return response(true, 422, "User already exist");
    // }

    //check user email existance
    let emailCondition: WhereOptions = {
        [Op.and]: [
            { email: { [Op.eq]: email } },
            ...(("id" in userData && [{ id: { [Op.ne]: userData?.id } }]) ||
                []),
        ],
    };

    const duplicateEmail = await findOne("USER", emailCondition, options);
    if (duplicateEmail) {
        return response(true, 422, "User already exist");
    }
    return response(false, 200, "valid user data");
};
