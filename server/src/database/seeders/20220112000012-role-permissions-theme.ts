/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import RolePermission from "../models/role_permission";
import { v4 as uuidv4 } from "uuid";

const seedData = [
    {
        id: uuidv4(),
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a", // super admin
        permission_id: "b75a8de9-8b2a-405b-8c54-15716cd6fb81", // update theme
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
