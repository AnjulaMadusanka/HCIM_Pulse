/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Job.TABLE_NAME, "expected_end_date", {
                type: DataTypes.INTEGER,
                allowNull: true,
            })
            .then(() => {
                return query.addColumn(Job.TABLE_NAME, "client_contact", {
                    type: DataTypes.STRING,
                    allowNull: true,
                });
            })
            .then(() => {
                return query.addColumn(Job.TABLE_NAME, "comments", {
                    type: DataTypes.STRING,
                    allowNull: true,
                });
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Job.TABLE_NAME, "expected_end_date")
            .then(() => {
                return query.removeColumn(Job.TABLE_NAME, "client_contact");
            })
            .then(() => {
                return query.removeColumn(Job.TABLE_NAME, "comments");
            });
    } catch (e) {
        return Promise.reject(e);
    }
}
