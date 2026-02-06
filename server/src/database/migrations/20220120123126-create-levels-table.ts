/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Level from "../models/level";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Level.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            short_name: {
                
                type: DataTypes.STRING,
                allowNull: false,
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
        return query.dropTable(Level.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
