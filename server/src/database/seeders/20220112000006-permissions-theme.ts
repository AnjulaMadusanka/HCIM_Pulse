/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    {
        id: "b75a8de9-8b2a-405b-8c54-15716cd6fb81",
        name: "UPDATE_THEME",
        description: "user can update a theme",
        is_configurable: false,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(Permission.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(Permission.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}
