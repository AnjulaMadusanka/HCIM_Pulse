/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Company from "../models/company";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.addColumn(Company.TABLE_NAME, "timezone", {
            type: DataTypes.STRING,
            allowNull: false
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.removeColumn(Company.TABLE_NAME, "timezone");
    } catch (e) {
        return Promise.reject(e);
    }
}