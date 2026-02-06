/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Resource.TABLE_NAME, "rate", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: true,
            }),
            query.changeColumn(Resource.TABLE_NAME, "cost_per_day", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: false,
                defaultValue: 0.0,
            }),
        ]);
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Resource.TABLE_NAME, "rate", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: true,
            }),
            query.changeColumn(Resource.TABLE_NAME, "cost_per_day", {
                type: DataTypes.DECIMAL(14, 2),
                allowNull: false,
                defaultValue: 0.0,
            }),
        ]);
    } catch (e) {
        return Promise.reject(e);
    }
}
