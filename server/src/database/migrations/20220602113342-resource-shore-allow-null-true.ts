/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .changeColumn(Resource.TABLE_NAME, "shore", {
                type: DataTypes.STRING,
                allowNull: true,
            })
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .changeColumn(Resource.TABLE_NAME, "shore", {
                type: DataTypes.STRING,
                allowNull: false,
            })
    } catch (e) {
        return Promise.reject(e);
    }
}
