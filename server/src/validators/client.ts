import { ValidationChain, body, param } from "express-validator";
import { ClientCreateDto, UpdateClientDto } from "modules/client/client.dto";
import { Response, response } from "helpers/apiResponse";
import { findOne } from "database";
import { Op } from "sequelize";
import { isEmpty } from "lodash";
import { WhereOptions, FindOptions } from "sequelize/types";
/**
 *
 * @returns validate create/update client  - domain level validation
 */
export const validateClientData = async (
    clientData: ClientCreateDto | UpdateClientDto
): Promise<Response> => {
    const options: FindOptions = {
        limit: 1,
        raw: true,
    };
    //check client name existance
    let whereCondition: WhereOptions = {
        [Op.and]: [
            { name: { [Op.eq]: clientData.clientName } },
            { deletedAt: null },
            ...(("clientId" in clientData && [
                { id: { [Op.ne]: clientData.clientId } },
            ]) ||
                []),
        ],
    };

    const duplicateClientName = await findOne(
        "CLIENT",
        whereCondition,
        options
    );
    if (!isEmpty(duplicateClientName)) {
        return response(true, 422, "Client already exists");
    }

    return response(false, 200, "valid client data");
};

export const clietnCreateRule = (): Array<ValidationChain> => {
    return [
        body("clientName")
            .not()
            .isEmpty()
            .withMessage("Client name is mandatory"),
    ];
};

export const clientDeleteRule = (): Array<ValidationChain> => {
    return [
        param("clientId").exists().withMessage("client id should be existed."),
        param("clientId")
            .not()
            .isEmpty()
            .withMessage("client id should not be empty."),
        param("clientId")
            .isUUID()
            .withMessage("client id is in invalid format."),
    ];
};

export const clientUpdateRule = (): Array<ValidationChain> => {
    return [
        param("clientId").exists().withMessage("client id should be existed"),
        param("clientId")
            .not()
            .isEmpty()
            .withMessage("client id should not be empty"),
        param("clientId")
            .isUUID()
            .withMessage("client id is in invalid format"),
        // body("clientName")
        //     .not()
        //     .isEmpty()
        //     .withMessage("client name is mandatory."),
    ];
};
