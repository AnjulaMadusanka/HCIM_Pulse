/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import RolePermission from "../models/role_permission";

const seedData = [
    // admin - user permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "127807e1-7636-4d1b-be1f-c32cacd711f1", // create a user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "17276d5c-fd64-4bb6-9cad-37379aa3a650", // retrieve user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "5c539828-d888-46be-abde-ef5f478db3c2", // update a user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "96a88628-2ba3-4919-9d7a-3ec9ee9ff1fa", // delete a user
    },
    // manger - user permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", // manager
        permission_id: "17276d5c-fd64-4bb6-9cad-37379aa3a650", // retrieve user
    },
    // admin - admin user permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "85f166c6-47c5-4e7c-8794-7a724269619e", // create a manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "0a563e1e-33dc-4fe6-aae7-2cfe68755f73", // retrieve manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "6e7ffcf3-6eaa-4741-a08a-246cdfe5aa29", // update a manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "8cbe1d0e-8b88-45b2-9ed6-f5bddf76bc2c", // delete a manager user
    },
    // admin - manager user permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "d79b2089-972a-4c1f-82d9-3bf3f849d289", // create a manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "c31ed549-9270-4e05-8b6d-841f1b202555", // retrieve manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "47a83bfa-f872-4ad2-be0b-cb1180cea76f", // update a manager user
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", // admin
        permission_id: "4270581e-0a3a-48ea-8d89-ecc637985764", // delete a manager user
    },
    // manager - manager user permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", // manager
        permission_id: "c31ed549-9270-4e05-8b6d-841f1b202555", // retrieve manager user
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
