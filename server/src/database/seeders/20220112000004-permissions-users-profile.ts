/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    {
        id: "b3fc2430-0600-46bf-bea3-6bfc7fd2e0d9",
        name: "READ_PROFILE",
        description: "user can view the profile",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "f93d2c93-d89e-4996-8efd-9c53d8fca457",
        name: "UPDATE_PROFILE",
        description: "user can edit the profile",
        is_configurable: true,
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
