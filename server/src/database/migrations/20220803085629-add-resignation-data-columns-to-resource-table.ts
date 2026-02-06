/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Resource.TABLE_NAME, "resignation_date", {
                type: DataTypes.INTEGER,
                allowNull: true,
                defaultValue: null,
            })
            .then(() => {
                return query.addColumn(
                    Resource.TABLE_NAME,
                    "resignation_reason",
                    {
                        type: DataTypes.STRING,
                        allowNull: true,
                        defaultValue: null,
                    }
                );
            })
            .then(() => {
                return query.addColumn(Resource.TABLE_NAME, "is_re_recruit", {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: false,
                });
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Resource.TABLE_NAME, "resignation_date")
            .then(() => {
                return query.removeColumn(
                    Resource.TABLE_NAME,
                    "resignation_reason"
                );
            })
            .then(() => {
                return query.removeColumn(Resource.TABLE_NAME, "is_re_recruit");
            });
    } catch (e) {
        return Promise.reject(e);
    }
}
