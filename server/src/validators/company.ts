import { checkSchema } from "express-validator";
import { response, Response } from "helpers/apiResponse";
import { configurationUpsertRules } from "modules/company/company.dto";

/**
 * api request validation
 * @param data
 * @returns
 *
 */

export const companyConfigurationCreateRules = (): any => {
    return [
        checkSchema({
            // name: {
            //     isEmpty: {
            //         errorMessage: "name field is Required",
            //         negated: false,
            //     },
            //     trim: true,
            //     isLength: {
            //         options: {
            //             min: 1,
            //             max: 200,
            //         },
            //     },
            // },
            countryCode: {
                trim: true,
                isLength: {
                    options: {
                        min: 0,
                        max: 200,
                    },
                },
            },
            stateCode: {
                trim: true,
                optional: { options: { nullable: true } },
                isLength: {
                    options: {
                        min: 1,
                        max: 200,
                    },
                },
            },
        }),
    ];
};

/**
 * validate create/update holiday domain
 * @param data
 * @returns
 *
 */

export const validateConfigurationData = async (
    _data: configurationUpsertRules
): Promise<Response> => {
    return response(false, 200, "Valid holiday Data");
};
