/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Company from "../models/company";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(Company.TABLE_NAME, "country_name", {
                type: DataTypes.STRING,
                allowNull: true,
            })
            .then(() => {
              return query.addColumn(Company.TABLE_NAME, "state_name", {
                  type: DataTypes.STRING,
                  allowNull: true,
              });
          })
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(Company.TABLE_NAME, "country_name")
            .then(() => {
              return query.removeColumn(Company.TABLE_NAME, "state_name");
          })
    } catch (e) {
        return Promise.reject(e);
    }
}
