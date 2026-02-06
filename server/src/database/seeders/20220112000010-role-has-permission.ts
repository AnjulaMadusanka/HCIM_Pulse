/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import RolePermission from "../models/role_permission";

const seedData = [
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", // super admin
        permission_id: "3c450132-565f-4ca9-9165-bf626c630ff9", //create role
    },
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", // super admin
        permission_id: "2eede794-8bea-467e-a411-04c807c34557", //update role
    },
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", //super-admin
        permission_id: "4033840d-5e66-4561-a5a5-9f587c126c0d", //read role
    },
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", //super-admin
        permission_id: "a0122421-e9a5-41f9-8807-7ee0ece4d648", //delete role
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "4033840d-5e66-4561-a5a5-9f587c126c0d", //read roles
    },
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(RolePermission.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(RolePermission.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}
