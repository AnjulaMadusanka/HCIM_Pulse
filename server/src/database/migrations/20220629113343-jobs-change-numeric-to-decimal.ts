/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Job.TABLE_NAME, "rate", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: false,
                defaultValue: 0.0,
            }),
            query.changeColumn(Job.TABLE_NAME, "return_percentage", {
                type: DataTypes.DECIMAL(14, 2),
                defaultValue: 100.0,
            }),
            query.changeColumn(Job.TABLE_NAME, "gross_profit", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: true,
            }),
        ]);
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Job.TABLE_NAME, "rate", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: false,
                defaultValue: 0.0,
            }),
            query.changeColumn(Job.TABLE_NAME, "return_percentage", {
                type: DataTypes.DECIMAL(14, 2),
                defaultValue: 100.0,
            }),
            query.changeColumn(Job.TABLE_NAME, "gross_profit", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: true,
            }),
        ]);
    } catch (e) {
        return Promise.reject(e);
    }
}
