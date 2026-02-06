/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    {
        id: "3c450132-565f-4ca9-9165-bf626c630ff9",
        name: "CREATE_ROLE",
        description: "user can create a role",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "2eede794-8bea-467e-a411-04c807c34557",
        name: "UPDATE_ROLE",
        description: "user can update a role",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "4033840d-5e66-4561-a5a5-9f587c126c0d",
        name: "READ_ROLE",
        description: "user can retrieve a role",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "a0122421-e9a5-41f9-8807-7ee0ece4d648",
        name: "DELETE_ROLE",
        description: "user can delete a role",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "127807e1-7636-4d1b-be1f-c32cacd711f1",
        name: "CREATE_USER",
        description: "user can create a user",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "17276d5c-fd64-4bb6-9cad-37379aa3a650",
        name: "READ_USER",
        description: "user can retrieve user details",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "5c539828-d888-46be-abde-ef5f478db3c2",
        name: "UPDATE_USER",
        description: "user can update a user",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
        is_configurable: true,
    },
    {
        id: "96a88628-2ba3-4919-9d7a-3ec9ee9ff1fa",
        name: "DELETE_USER",
        description: "user can delete a user",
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
