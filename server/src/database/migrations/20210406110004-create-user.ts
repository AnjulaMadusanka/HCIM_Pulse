/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import User from "../models/user";
import Role from "../models/role";

const foreignKeyOptions = {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
};

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(User.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            first_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            last_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            is_active_account: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            fialed_login_attempts: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
            },
            account_lock_until: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
            },
            password_reset_link_expire_on: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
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
            profile_pic_ref: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            profile_pic_thumbnail: {
                type: DataTypes.BLOB("long"),
                allowNull: true,
            },
            created_at: {
                type: DataTypes.INTEGER,
            },
            updated_at: {
                type: DataTypes.INTEGER,
            },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(User.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
