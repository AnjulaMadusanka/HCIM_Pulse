import {
    findAll,
    bulkUpdate,
    rawQuery,
    getById,
    update,
    findOne,
    create,
} from "database";
import { Transaction } from "sequelize";
import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import { getSequelize as sequelize } from "database/datasource";
import { DATABASE_MODEL } from "database/constants";
import { v4 } from "uuid";

import {
    IPermissionData,
    IExistingPermissionData,
    RoleHasPermissionData,
    // RolePermission,
} from "./permission.dto";
import {
    generatePermissionObject,
    generateRoleHasPermissionObject,
} from "util/Core";
import { redis } from "util/Redis";

/**
 * Modify Permissions
 */
export const modifyPermissions = async (
    data: IPermissionData
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const results = await connections.hcim.transaction(
            async (t: Transaction) => {
                const { roleId, permissions } = data;

                const permissionData = await findAll(
                    "ROLE",
                    { id: roleId },
                    {
                        transaction: t,
                        include: [DATABASE_MODEL.PERMISSION],
                    }
                );

                const existingPermissions = [
                    ...permissionData.map(
                        ({ permission }: IExistingPermissionData) => {
                            const { role_permission } = permission;
                            const { id, permission_id } = role_permission;
                            return { id, permissionId: permission_id };
                        }
                    ),
                ];

                const existingPermissionSet = new Set(
                    existingPermissions.map(({ permissionId }) => permissionId)
                );
                const newPermissionSet = new Set(permissions);

                const removedPermissions = [
                    ...new Set(
                        existingPermissions
                            .map(({ permissionId }) => permissionId)
                            .filter((x) => !newPermissionSet.has(x))
                    ),
                ];

                const addedPermissions = [
                    ...new Set(
                        permissions.filter((x) => !existingPermissionSet.has(x))
                    ),
                ];

                const addedPermissionsByUser = addedPermissions.map(
                    (permission_id: string) => ({
                        id: v4(),
                        role_id: roleId,
                        permission_id,
                    })
                );

                if (addedPermissions.length) {
                    await bulkUpdate("ROLE_PERMISSION", addedPermissionsByUser);
                }

                if (removedPermissions.length) {
                    const removedIds = existingPermissions
                        .filter(({ permissionId }) =>
                            removedPermissions.includes(permissionId)
                        )
                        .map(({ id }) => `"${id}"`);
                    // Only raw query works, Don't know why (｡•́︿•̀｡)
                    // TODO: Must resolve this issue ASAP
                    const query = `DELETE FROM ${
                        DATABASE_MODEL.ROLE_PERMISSION
                    } WHERE id in (${removedIds.join(",")})`;
                    await rawQuery(query, { transaction: t });
                }

                return response(
                    false,
                    201,
                    "Permissions updated successfully."
                );
            }
        );

        return results;
    } catch (error) {
        logMessage("error", error);
        if (error.response) {
            const { Status, Title, Detail } = error.response.body;
            return response(true, Status, `${Title} : ${Detail}`);
        }
        return response(
            true,
            500,
            "Error occurred while updating permissions",
            {}
        );
    }
};

/**
 * Get User By Id
 */
export const readPermissions = async (roleId = ""): Promise<Response> => {
    try {
        if (!roleId) {
            return response(true, 400, "User role is mandatory.");
        }

        const permissionData = await findAll(
            "ROLE",
            { id: roleId },
            {
                include: [DATABASE_MODEL.PERMISSION],
            }
        );

        return response(
            false,
            200,
            "User recieved successfully.",
            permissionData
        );
    } catch (error) {
        logMessage("error", error);
        if (error.response) {
            const { Status, Title, Detail } = error.response.body;
            return response(true, Status, `${Title} : ${Detail}`);
        }
        return response(
            true,
            500,
            "Error occurred while reading permissions",
            {}
        );
    }
};

/**
 * Get Role Has Permisions
 *
 */

export const getRoleHasPermissions = async (roleId = ""): Promise<Response> => {
    try {
        //  RolePermission[]
        let permissionData = [];
        let finalData: any = {};

        permissionData = await findAll(
            "ROLE",
            { id: roleId },
            {
                include: [DATABASE_MODEL.PERMISSION],
            }
        );

        permissionData.forEach((element: any) => {
            //generate the CRUD OBJECT
            if (element.permission.id) {
                finalData = generateRoleHasPermissionObject(element, finalData);
            }
        });

        // const newRolePermission: any = {};
        // //filter the final data  if  1 or more than 1  Configurable permissions
        // if (finalData) {
        //     Object.keys(finalData || {}).forEach((key) => {
        //         if (
        //             Object.values(finalData[key]).filter(
        //                 (v: any) => v.isConfigurable
        //             ).length > 0
        //         ) {
        //             newRolePermission[key] = finalData[key];
        //         }
        //     });
        // }

        return response(
            false,
            200,
            "Role Permission recieved successfully.",
            finalData
        );
    } catch (error) {
        logMessage("error", error);
        console.log("Err>>", error);
        return response(
            true,
            500,
            "Error occurred while reading permissions",
            {}
        );
    }
};

/**
 * Get  Permisions
 *
 */

export const getPermissions = async (sessionUser: any): Promise<Response> => {
    try {
        //  RolePermission[]
        let permissionData = [];
        let finalData: any = {};

        permissionData = await findAll("PERMISSION", {});

        permissionData.forEach((element: any) => {
            //generate the CRUD OBJECT
            if (element.id) {
                finalData = generatePermissionObject(element, finalData);
            }
        });

        console.log(sessionUser.role.name === "SUPER_ADMIN");
        // const newRolePermission: any = {};
        //filter the final data  if  1 or more than 1  Configurable permissions
        // if (finalData) {
        //     Object.keys(finalData || {}).forEach((key) => {
        //         if (
        //             Object.values(finalData[key]).filter(
        //                 (v: any) => v.isConfigurable
        //             ).length > 0
        //         ) {
        //             newRolePermission[key] = finalData[key];
        //         }
        //     });
        // }

        return response(
            false,
            200,
            " Permission recieved successfully.",
            finalData
        );
    } catch (error) {
        logMessage("error", error);
        console.log("Err>>", error);
        return response(
            true,
            500,
            "Error occurred while reading permissions",
            {}
        );
    }
};

/**
 * Update Role Has Permissions
 */
export const updateRoleHasPermission = async (
    data: RoleHasPermissionData
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const results = await connections.hcim.transaction(
            async (t: Transaction) => {
                const { id, isAllowed, roleId } = data;

                const rolePermission = await getById("ROLE_PERMISSION", id);

                if (!rolePermission) {
                    return response(true, 404, "Role permission not be found!");
                }
                const updateData = {
                    id,
                    isAllowed,
                };
                const result = await update("ROLE_PERMISSION", updateData, {
                    transaction: t,
                });
                if (!result) {
                    return response(
                        true,
                        500,
                        "Error occured while updating role permission"
                    );
                }

                const updatedPermissions = await findAll(
                    "ROLE",
                    { id: roleId },
                    {
                        include: [DATABASE_MODEL.PERMISSION],
                    }
                );
                const permission = updatedPermissions.map(
                    ({ permission }: any) => ({
                        id: permission.id,
                        name: permission.name,
                        isAllowed: permission?.role_permission?.isAllowed,
                    })
                );

                await redis.set(roleId, JSON.stringify(permission));

                console.log("result=>", result);
                return response(
                    false,
                    200,
                    "Permissions updated successfully.",
                    result
                );
            }
        );

        return results;
    } catch (error) {
        logMessage("error", error);
        if (error.response) {
            const { Status, Title, Detail } = error.response.body;
            return response(true, Status, `${Title} : ${Detail}`);
        }
        return response(
            true,
            500,
            "Error occurred while updating permissions",
            {}
        );
    }
};

/**
 * Create Role Has Permissions
 */
export const createRoleHasPermission = async (
    data: RoleHasPermissionData
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const results = await connections.hcim.transaction(
            async (t: Transaction) => {
                const { roleId, permissionId } = data;

                const rolePermission = await findOne("ROLE_PERMISSION", {
                    roleId,
                    permissionId,
                });

                if (rolePermission) {
                    return response(true, 409, "Permission Already Exist");
                }
                const createData = {
                    roleId,
                    permissionId,
                };
                const result = await create("ROLE_PERMISSION", createData, {
                    transaction: t,
                });
                if (!result) {
                    return response(
                        true,
                        500,
                        "Error occured while creating role permission"
                    );
                }

                const updatedPermissions = await findAll(
                    "ROLE",
                    { id: roleId },
                    {
                        include: [DATABASE_MODEL.PERMISSION],
                    }
                );
                const permission = updatedPermissions.map(
                    ({ permission }: any) => ({
                        id: permission.id,
                        name: permission.name,
                        isAllowed: permission?.role_permission?.isAllowed,
                    })
                );

                await redis.set(roleId, JSON.stringify(permission));

                return response(
                    false,
                    200,
                    "Permissions created successfully.",
                    result
                );
            }
        );

        return results;
    } catch (error) {
        logMessage("error", error);
        console.log("[error]", error);
        return response(
            true,
            500,
            "Error occurred while creating permissions",
            {}
        );
    }
};
