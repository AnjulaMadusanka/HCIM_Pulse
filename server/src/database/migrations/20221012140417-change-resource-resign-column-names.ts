/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .renameColumn(Resource.TABLE_NAME, "resignation_date", "status_changed_date")
            .then(() => {
              return query.renameColumn(Resource.TABLE_NAME, "resignation_reason", "comments")
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
      return query
      .renameColumn(Resource.TABLE_NAME, "status_changed_date", "resignation_date" )
      .then(() => {
        return query.renameColumn(Resource.TABLE_NAME, "comments", "resignation_reason")
      });
    } catch (e) {
        return Promise.reject(e);
    }
}
