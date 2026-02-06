/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";
import Resource from "../models/resource";
import JobResource from "../models/job_resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(JobResource.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            job_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Job.TABLE_NAME,
                    key: "id",
                },
            },
            resource_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Resource.TABLE_NAME,
                    key: "id",
                },
            },
            assign_date: {
                type: DataTypes.INTEGER,
            },
            unassign_date: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            is_assigned: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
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
        return query.dropTable(JobResource.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}
