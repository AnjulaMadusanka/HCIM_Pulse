/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Job.TABLE_NAME, "job_location", {
                type: DataTypes.STRING,
                allowNull: true,
                defaultValue: null,
            })
            .then(() => {
                return query.addColumn(Job.TABLE_NAME, "remote_working", {
                    type: DataTypes.STRING,
                    allowNull: true,
                    defaultValue: null,
                });
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Job.TABLE_NAME, "job_location")
            .then(() => {
                return query.removeColumn(Job.TABLE_NAME, "remote_working");
            });
    } catch (e) {
        return Promise.reject(e);
    }
}
