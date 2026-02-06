/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Resource.TABLE_NAME, "is_resigned", {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            })
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Resource.TABLE_NAME, "is_resigned")
    } catch (e) {
        return Promise.reject(e);
    }
}
