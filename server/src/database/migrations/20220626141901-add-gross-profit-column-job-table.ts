/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Job.TABLE_NAME, "gross_profit", {
                type: DataTypes.INTEGER,
                allowNull: true,
            })
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Job.TABLE_NAME, "gross_profit")
    } catch (e) {
        return Promise.reject(e);
    }
}
