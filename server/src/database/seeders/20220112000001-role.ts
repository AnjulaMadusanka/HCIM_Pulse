/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Role from "../models/role";

const seedData = [
    {
        id: "47bf70bc-449c-44d9-9895-0695b851620a",
        name: "SUPER_ADMIN",
        description: "super admin for system configs",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "2cf208bd-51f1-45eb-8c73-dab510659157",
        name: "ADMIN",
        description: "admin of an organization",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6",
        name: "MANAGER",
        description: "Manager of an organization",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(Role.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(Role.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}
