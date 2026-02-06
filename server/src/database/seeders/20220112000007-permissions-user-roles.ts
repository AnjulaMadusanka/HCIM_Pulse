/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    {
        id: "d79b2089-972a-4c1f-82d9-3bf3f849d289",
        name: "CREATE_MANAGER_USER",
        description: "user can create manger role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "c31ed549-9270-4e05-8b6d-841f1b202555",
        name: "READ_MANAGER_USER",
        description: "user can read manger role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "47a83bfa-f872-4ad2-be0b-cb1180cea76f",
        name: "UPDATE_MANAGER_USER",
        description: "user can update manger role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "4270581e-0a3a-48ea-8d89-ecc637985764",
        name: "DELETE_MANAGER_USER",
        description: "user can delete manger role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "85f166c6-47c5-4e7c-8794-7a724269619e",
        name: "CREATE_ADMIN_USER",
        description: "user can create admin role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "0a563e1e-33dc-4fe6-aae7-2cfe68755f73",
        name: "READ_ADMIN_USER",
        description: "user can read admin  role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "6e7ffcf3-6eaa-4741-a08a-246cdfe5aa29",
        name: "UPDATE_ADMIN_USER",
        description: "user can update admin  role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "8cbe1d0e-8b88-45b2-9ed6-f5bddf76bc2c",
        name: "DELETE_ADMIN_USER",
        description: "user can delete admin  role users",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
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
