/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import RoleHasPermission from "../models/role_permission";
import Role from "../models/role";
import Permission from "../models/permission";

const foreignKeyOptions = {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
};

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(RoleHasPermission.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            role_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Role.TABLE_NAME,
                    key: "id",
                },
                ...foreignKeyOptions,
            },
            permission_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Permission.TABLE_NAME,
                    key: "id",
                },
                ...foreignKeyOptions,
            },
            is_allowed: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(RoleHasPermission.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
