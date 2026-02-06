/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Company from "../models/company";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Company.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            country_code: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            state_code: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            is_state_selected: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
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
                allowNull: true
            },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(Company.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
