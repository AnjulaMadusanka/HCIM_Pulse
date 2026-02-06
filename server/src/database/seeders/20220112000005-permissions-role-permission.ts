/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    {
        id: "6166d644-09e9-42c8-908f-d6dbfa37eaee",
        name: "READ_PERMISSION",
        description: "user can read role permissions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "e932c37d-0677-4b9d-9dc5-343288440b99",
        name: "UPDATE_PERMISSION",
        description: "user can update role permissions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "8980129d-a06f-4031-89ad-ec60ab202e46",
        name: "CREATE_PERMISSION",
        description: "user can create role permissions",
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
