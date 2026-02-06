/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import RolePermission from "../models/role_permission";

const seedData = [
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "6166d644-09e9-42c8-908f-d6dbfa37eaee", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "e932c37d-0677-4b9d-9dc5-343288440b99", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "8980129d-a06f-4031-89ad-ec60ab202e46", // create permission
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
