/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";
import Client from "../models/client";
import User from "../models/user";
import Status from "../models/status";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Job.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            client_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Client.TABLE_NAME,
                    key: "id",
                },
            },
            account_manager_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: User.TABLE_NAME,
                    key: "id",
                },
            },
            rate: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            start_date: {
                type: DataTypes.INTEGER,
            },
            end_date: {
                type: DataTypes.INTEGER,
            },
            interview_date: {
                type: DataTypes.INTEGER,
            },
            return_percentage: {
                type: DataTypes.INTEGER,
            },
            status_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Status.TABLE_NAME,
                    key: "id",
                },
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
        return query.dropTable(Job.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
