import { Op, Transaction } from "sequelize";
import { getSequelize as sequelize } from "database/datasource";
import {
    bulkCreate,
    create,
    findAll,
    findOne,
    getById,
    update,
} from "database";
import { response, Response } from "helpers/apiResponse";

import { KeyValueObject } from "common";
import { logMessage } from "util/Logger";
import { upperCase } from "lodash";

import { CreateRoleDto, UpdateRoleDto } from "./role.dto";
import { DATABASE_MODEL } from "database/constants";
import { redis } from "util/Redis";


/**
 * Get Roles
 */
export const getRoles = async (
    queryOpts: KeyValueObject
): Promise<Response> => {
    try {
        const queryOptions = { ...queryOpts };
        const options = {};
        const result = await findAll("ROLE", queryOptions, options);
        if (!result) {
            return response(true, 404, "Roles could not be found!");
        }
        return response(false, 200, "Role recieved successfully.", result);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get roles", {});
    }
};

/**
 * Get Roles
 */
export const getRoleList = async (
    queryOpts: KeyValueObject,
    sessionUser: any
): Promise<Response> => {
    try {
        const queryOptions = { ...queryOpts, id: {
            [Op.ne]: '47bf70bc-449c-44d9-9895-0695b851620a'
          }};
        const options = {};
        const result = await findAll("ROLE", queryOptions, options);
        const { role } = sessionUser;
        if (!result) {
            return response(true, 404, "Roles could not be found!");
        }
        const allowedPermissions = sessionUser.permissionData.map(
            (v: any) => v.isAllowed && v.name
        );

        let allowedRoles = [];

        if (role.name === "SUPER_ADMIN") {
            allowedRoles = result.map(
                ({ name, id }: any) => {
                    return {
                        name,
                        id,
                    };
                }
            );
        } else {
            for (const { name, id } of result) {
                if (
                    allowedPermissions.some(
                        (p: any) => p === `READ_${name}_USER`
                    )
                ) {
                    allowedRoles.push({ name, id });
                }
            }
        }
        return response(false, 200, "Role recieved successfully.", allowedRoles);
    } catch (error) {
        logMessage("error", error);
        console.log(error);
        return response(true, 500, "Error occurred while get roles", {});
    }
};

/**
 * Create Roles
 */

export const createRoles = async (data: CreateRoleDto): Promise<Response> => {
    try {
        const { name, description } = data;
        const roleName = upperCase(name);
        const finalName = roleName.trim().split(" ").join("_");

        const role: CreateRoleDto = {
            name: finalName,
            description,
        };

        const res = await findOne("ROLE", { name: role.name });

        if (res) {
            return response(true, 422, "Role name  already taken");
        }

        const result = await create("ROLE", role);

        if (!result) {
            return response(true, 400, "Error occured while creating role");
        }

        const permissions = [
            {
                name: `CREATE_${result.name}_USER`,
                description: `user can create ${result.name}`,
                isConfigurable: true,
            },
            {
                name: `READ_${result.name}_USER`,
                description: `user can read ${result.name}`,
                isConfigurable: true,
            },
            {
                name: `UPDATE_${result.name}_USER`,
                description: `user can update ${result.name}`,
                isConfigurable: true,
            },
            {
                name: `DELETE_${result.name}_USER`,
                description: `user can update ${result.name}`,
                isConfigurable: true,
            },
        ];
        await bulkCreate("PERMISSION", permissions);

        return response(
            false,
            201,
            "New Role has been created successfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        console.log("ERRor>>>>>>>", error);
        return response(true, 500, "Error occurred while creating role", {});
    }
};

/**
 * Update Roles
 */

export const updateRoles = async (
    id: string,
    data: UpdateRoleDto
): Promise<Response> => {
    try {
        const connections: any = sequelize();
        const result = await connections.hcim.transaction(async (t: Transaction) => {
            const { name, description } = data;
            const roleName = upperCase(name);
            const finalName = roleName.trim().split(" ").join("_");

            const currentData = await getById("ROLE", id);
            if (!currentData) {
                return response(true, 404, "Role could not be found!");
            }

            const updateData = {
                id,
                name: finalName,
                description,
            };

            const res = await findOne("ROLE", {
                name: updateData.name,
                id: { [Op.ne]: id },
            });

            if (res) {
                return response(true, 422, "Role name  already taken");
            }

            const result = await update("ROLE", updateData, {
                transaction: t,
            });
            const permissions = await findAll("PERMISSION");
            for (const { id, name } of permissions) {
                const rolePermission = name.split("_");
                const operation = rolePermission.splice(0, 1);
                const roleName = rolePermission.join("_");
                if (roleName === `${currentData.name}_USER`) {
                    await update(
                        "PERMISSION",
                        {
                            name: `${operation[0]}_${updateData.name}_USER`,
                        },
                        {},
                        {
                            id,
                        }
                    );
                }
            }

            const updatedPermissions = await findAll(
                "ROLE",
                { id },
                {
                    include: [DATABASE_MODEL.PERMISSION],
                }
            );
            const permission = updatedPermissions.map(({ permission }: any) => ({
                id: permission.id,
                name: permission.name,
                isAllowed: permission?.role_permission?.isAllowed,
            }));

            await redis.set(id, JSON.stringify(permission));

            if (!result) {
                return response(true, 500, "Error occured while updating role");
            }

            return response(false, 200, "Role updated successfully.", result);
        });
        return result;
    } catch (error) {
        logMessage("error", error);
        return response(true, 500, "Error occurred while updating role", {});
    }
};
