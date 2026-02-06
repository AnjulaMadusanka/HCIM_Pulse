/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";
import Level from "../models/level";
import Division from "../models/division";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Resource.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            employee_code: {
                type: DataTypes.STRING,
                primaryKey: true,
                allowNull: false,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            division_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Division.TABLE_NAME,
                    key: "id"
                }
            },
            level_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Level.TABLE_NAME,
                    key: "id",
                },
            },
            location: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            address: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            phone_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            cost_per_day: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: 0,
            },
            is_new_resource: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            recruitement_date: {
                type: DataTypes.INTEGER,
            },
            created_at: {
                type: DataTypes.INTEGER,
            },
            updated_at: {
                type: DataTypes.INTEGER,
            },
            deleted_at: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            created_by: {
                type: DataTypes.UUID,
            },
            updated_by: {
                type: DataTypes.UUID,
            },
            deleted_by: {
                type: DataTypes.UUID,
                allowNull: true,
            },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(Resource.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
