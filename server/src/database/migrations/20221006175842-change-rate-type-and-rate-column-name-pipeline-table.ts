/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .renameColumn(Resource.TABLE_NAME, "rate_type", "contract_type")
            .then(() => {
              return query.renameColumn(Resource.TABLE_NAME, "rate", "salary")
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
      return query
      .renameColumn(Resource.TABLE_NAME, "contract_type" , "rate_type")
      .then(() => {
        return query.renameColumn(Resource.TABLE_NAME, "salary", "rate")
      });
    } catch (e) {
        return Promise.reject(e);
    }
}
