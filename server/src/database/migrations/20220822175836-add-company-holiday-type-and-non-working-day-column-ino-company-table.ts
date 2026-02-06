/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Company from "../models/company";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Company.TABLE_NAME, "holiday_type", {
                type: DataTypes.JSON,
                allowNull: true,
                defaultValue: null,
            })
            .then(() => {
                return query.addColumn(
                    Company.TABLE_NAME,
                    "non_working_day",
                    {
                        type: DataTypes.JSON,
                        allowNull: true,
                        defaultValue: null,
                    }
                );
            })
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Company.TABLE_NAME, "holiday_type")
            .then(() => {
                return query.removeColumn(
                    Company.TABLE_NAME,
                    "non_working_day"
                );
            })
    } catch (e) {
        return Promise.reject(e);
    }
}
