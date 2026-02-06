"use strict";
/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.renameColumn(
            Resource.TABLE_NAME,
            "cloud_marc_start_date",
            "contract_start_date"
        );
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.renameColumn(
            Resource.TABLE_NAME,
            "contract_start_date",
            "cloud_marc_start_date"
        );
    } catch (e) {
        return Promise.reject(e);
    }
}
