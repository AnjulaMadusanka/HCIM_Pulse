import { Response, response } from "helpers/apiResponse";
import { ClientCreateDto, UpdateClientDto } from "./client.dto";
import { logMessage } from "util/Logger";
import ClientService from "services/clientService";
import { isEmpty } from "lodash";
import { clientValidation } from "validators";
import { KeyValueObject } from "common";
import { findOne } from "database";

export const createClient = async (
    clientData: ClientCreateDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        const validationResult: Response = await clientValidation.validateClientData(
            clientData
        );
        if (validationResult.error) {
            return validationResult;
        }

        const result = await ClientService.createClient(clientData);
        if (isEmpty(result)) {
            return response(true, 500, "Error occured while adding new client");
        }

        return response(false, 201, "Client Inserted Successfully.", result);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while creating new client");
    }
};

export const getAllClients = async (
    loggedUser: any,
    queryOptions: KeyValueObject
): Promise<Response> => {
    try {
        // if (loggedUser && loggedUser.role.name !== "ADMIN") {
        //     return response(true, 403, "Access Denied");
        // }

        const user = await findOne("USER", {
            id: loggedUser.id,
        });

        if (!user) {
            return response(true, 404, "User could not be found");
        }

        const clients = await ClientService.getAllClients(queryOptions);

        if (!clients) {
            return response(true, 404, "Clients could not be found.");
        }

        return response(false, 200, "Clients Retrieved Successfully.", clients);
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while retrieving clients");
    }
};

export const deleteClientById = async (
    clientId: string,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const client = await findOne("CLIENT", {
            id: clientId,
        });

        if (!client) {
            return response(true, 404, "Client could not be found.");
        }
        
        const isAssignedClient = await findOne("JOB", {
            client_id: clientId,
            deleted_at: null
        })

        if (isAssignedClient) {
            return response(true, 422, "This client has related resources");
        }
        const result = await ClientService.deleteClientById(clientId, loggedUser);
        if (!result) {
            return response(true, 500, "Error occured while deleting client.");
        }

        return response(false, 200, "Client deleted successfully.");
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while deleting client.");
    }
};

export const updateClientById = async (
    requestData: UpdateClientDto,
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const client = await findOne('CLIENT', {
            id: requestData.clientId
        });

        if (!client) {
            return response(true, 404, "Client could not be found.");
        }

        const validationResult: Response = await clientValidation.validateClientData(requestData);
        if (validationResult.error) {
            return validationResult;
        }

        const updatedClient  = await ClientService.updateClientById(requestData);

        if (!updatedClient) {
            return response(true, 500, "Error occured while updating client.");
        }
        return response(false, 200, "Client Updated Successfully.", updatedClient)
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while upating client");
    }
};
