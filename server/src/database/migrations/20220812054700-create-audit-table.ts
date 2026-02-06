/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Audit from "../models/audit";
import User from "../models/user";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Audit.TABLE_NAME, {
          id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4
        },
        model: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        record_id: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        action: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        previouse_state: {
            type: DataTypes.JSON,
        },
        next_state: {
            type: DataTypes.JSON,
        },
        created_date: {
            type: DataTypes.INTEGER
        },
        created_user: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: User.TABLE_NAME,
                key: "id"
            }
        },
        updated_date: {
            type: DataTypes.INTEGER
        },
        updated_user: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: User.TABLE_NAME,
                key: "id"
            }
        },
        created_at: {
            type: DataTypes.INTEGER
        },
        created_by: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: User.TABLE_NAME,
                key: "id"
            }
        },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(Audit.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
