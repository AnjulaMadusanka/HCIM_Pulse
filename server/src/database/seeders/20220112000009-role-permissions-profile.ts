/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import RolePermission from "../models/role_permission";

const seedData = [
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "f93d2c93-d89e-4996-8efd-9c53d8fca457", // edit profile
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", // manager user
        permission_id: "f93d2c93-d89e-4996-8efd-9c53d8fca457", // edit profile
    },
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", // super admin
        permission_id: "f93d2c93-d89e-4996-8efd-9c53d8fca457", // edit profile
    },
    // View profile
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "b3fc2430-0600-46bf-bea3-6bfc7fd2e0d9", // view profile
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", // manger user
        permission_id: "b3fc2430-0600-46bf-bea3-6bfc7fd2e0d9", // view profile
    },
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", // super admin
        permission_id: "b3fc2430-0600-46bf-bea3-6bfc7fd2e0d9", // view profile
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
