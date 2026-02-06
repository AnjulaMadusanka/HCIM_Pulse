/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";
import EmployeeType from "../models/employee_type";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Resource.TABLE_NAME, "employee_type_id", {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: EmployeeType.TABLE_NAME,
                    key: "id",
                },
            })
            .then(() => {
                return query.addColumn(Resource.TABLE_NAME, "shore", {
                    type: DataTypes.STRING,
                    allowNull: false,
                });
            })
            .then(() => {
                return query.addColumn(
                    Resource.TABLE_NAME,
                    "cloud_marc_start_date",
                    {
                        type: DataTypes.INTEGER,
                        allowNull: true,
                    }
                );
            })
            .then(() => {
                return query.addColumn(
                    Resource.TABLE_NAME,
                    "contract_end_date",
                    {
                        type: DataTypes.INTEGER,
                        allowNull: true,
                    }
                );
            })
            .then(() => {
                return query.addColumn(Resource.TABLE_NAME, "staff_care", {
                    type: DataTypes.STRING,
                    allowNull: true,
                });
            })
            .then(() => {
                return query.addColumn(
                    Resource.TABLE_NAME,
                    "rate_type",
                    {
                        type: DataTypes.STRING,
                        allowNull: true,
                    }
                );
            })
            .then(() => {
                return query.addColumn(
                    Resource.TABLE_NAME,
                    "rate",
                    {
                        type: DataTypes.INTEGER,
                        allowNull: true,
                    }
                );
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Resource.TABLE_NAME, "employee_type_id")
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "shore")})
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "cloud_marc_start_date")})
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "contract_end_date")})
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "staff_care")})
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "rate_type")})
            .then(() => { return query.removeColumn(Resource.TABLE_NAME, "rate")});
    } catch (e) {
        return Promise.reject(e);
    }
}
