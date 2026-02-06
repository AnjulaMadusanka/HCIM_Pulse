/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import RolePermission from "../models/role_permission";

const seedData = [
/////////Admin//////////////
    //client permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "710de3a9-820c-4454-8ffc-a1d291efd3aa", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "30699804-c544-4ada-a9b0-48ecd6cfb378", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "a1607a59-6d6b-4fd0-8593-eca95277a493", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "0fbbff4c-08fe-4d8c-a581-d5c8a1b747d2", // delete permission
    },
    //company configuration permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "7dd80431-af6f-4b7a-9f8f-ba319748667b", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "8e37d1d1-7575-470d-bbaf-ed3eed9b67af", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "28970bb7-9376-4436-a01a-81695e4a306e", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "b19f9352-b65f-4fa8-b877-0c263cd11a1a", // delete permission
    },
    //division permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "8ddfbcde-fef2-4d68-a50e-395f8b027c51", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "6e2a67d9-a633-437f-bf94-a5c6ff6a7bc8", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "4a15ea47-c0f4-4585-b296-625d459b7dd5", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "6c67a3e7-a768-496d-9086-fec0e9a067ce", // delete permission
    },
    //holiday permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "5fd2cb0a-8897-4e95-a8d3-cb82b286b50c", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "a49637ff-b1a6-443b-8f99-59520c45e6b1", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "a1aef507-97d8-4d7b-b163-f4ad15cefe9c", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "80c20ade-9c54-423c-904d-f1e0fe5d91a9", // delete permission
    },
    //job permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "b138cff2-7211-4db0-a85e-96eae6e61bf4", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "dd6565cf-195b-4035-994a-0ed135230e4c", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "79c157a4-d7d5-4b68-b421-e10db93d0278", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "9db4cecf-9c4f-49ed-982c-b41471045c54", // delete permission
    },
    //level permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "ba7f5963-4514-4f5c-a3c3-badc91c91d0b", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "855c21c0-2d3f-4a49-aa76-7e3c603115ff", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "6d2e338a-61f1-4eab-8fe6-4210476d2406", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "2579532c-4ae1-4c77-b6c5-ca2728d3287f", // delete permission
    },
    //leave permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "e9bfeca0-cd77-4a77-b42b-4de8a7cced5d", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "f36f6473-e0da-42b4-b43f-73ce6868ff28", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "bb3cf7a6-8b1c-4267-9ed6-18f6d6ab8e4b", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "18457da5-559b-41b5-a802-8ee689d83f8d", // delete permission
    },
    //skill permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "d5bad97d-35ad-4e67-8427-98d556d502f2", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "3899eb68-1b8b-44d8-bb1b-9699adb0b0eb", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "3106eb94-298e-46a9-8ce9-e837a2b16a90", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "b8d634ac-0d9a-43e9-8f70-d94e21d61545", // delete permission
    },
    //status permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "bc7c9f6e-d6f1-4e66-b438-8fa0a844ef70", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "e1c22ba1-6499-474d-99d2-dfc7a174627e", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "570bfb59-30f2-485a-bd55-40cdf20783ec", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "55a12a1b-da24-4cdb-9d46-7cea02d919dd", // delete permission
    },
    //target permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "c3963174-c668-4c19-a34b-81ebe1da112f", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "eb15cdbb-ec33-424d-b833-f643aef62b94", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "1c2e0718-8544-40a1-ab92-28c5453bd7f5", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "13f3834d-cd30-4db3-b2ef-bbd42ef4d167", // delete permission
    },
      //resource permissions
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "beaad3b5-f945-4e4e-969b-d80ae0afafcc", //read permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "e72700b1-c08a-4ba2-9566-d3c81d2cf1b8", // update permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "4058b56b-a6f9-49ef-9d8f-f5b5222270a3", // create permission
    },
    {
        id: uuidv4(),
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157", //admin
        permission_id: "44757603-0231-4156-bff1-8aef4b573868", // delete permission
    },

////////Manager///////////
    //client permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "710de3a9-820c-4454-8ffc-a1d291efd3aa", //read permission
    },
    //company configuration permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "7dd80431-af6f-4b7a-9f8f-ba319748667b", //read permission
    },
    //division permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "8ddfbcde-fef2-4d68-a50e-395f8b027c51", //read permission
    },
    //holiday permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "5fd2cb0a-8897-4e95-a8d3-cb82b286b50c", //read permission
    },
    //job permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "b138cff2-7211-4db0-a85e-96eae6e61bf4", //read permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "dd6565cf-195b-4035-994a-0ed135230e4c", // update permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "79c157a4-d7d5-4b68-b421-e10db93d0278", // create permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "9db4cecf-9c4f-49ed-982c-b41471045c54", // delete permission
    },
    //level permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "ba7f5963-4514-4f5c-a3c3-badc91c91d0b", //read permission
    },
    //leave permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "e9bfeca0-cd77-4a77-b42b-4de8a7cced5d", //read permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "f36f6473-e0da-42b4-b43f-73ce6868ff28", // update permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "bb3cf7a6-8b1c-4267-9ed6-18f6d6ab8e4b", // create permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "18457da5-559b-41b5-a802-8ee689d83f8d", // delete permission
    },
    //skill permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "d5bad97d-35ad-4e67-8427-98d556d502f2", //read permission
    },
    //status permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "bc7c9f6e-d6f1-4e66-b438-8fa0a844ef70", //read permission
    },
    //target permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "c3963174-c668-4c19-a34b-81ebe1da112f", //read permission
    },
      //resource permissions
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "beaad3b5-f945-4e4e-969b-d80ae0afafcc", //read permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "e72700b1-c08a-4ba2-9566-d3c81d2cf1b8", // update permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "4058b56b-a6f9-49ef-9d8f-f5b5222270a3", // create permission
    },
    {
        id: uuidv4(),
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6", //manager
        permission_id: "44757603-0231-4156-bff1-8aef4b573868", // delete permission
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
