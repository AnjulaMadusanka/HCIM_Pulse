import { findAll } from "database";
import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";

export const getAllEmployeTypes =  async(
    loggedUser: any,
):Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }

        const result =  await findAll("EMPLOYEE_TYPE", {
            deletedAt: null
        })
        return response(false, 200, "Employee types retrieved successfully.", result)
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occured while retrieving employee types")
    }
}