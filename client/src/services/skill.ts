import { request, POST, PUT, GET, DELETE } from "@/api/adapter";

export async function query() {
    return await request("api/skills", GET, {}, {} );
};

export async function querySkills(payload: any) {
    return await request("api/skills", GET, {}, payload );
};

export async function create( payload:any) {
    return await request(`api/skills`, POST, payload, {});
};

export async function deleteSkillById (payload: any) {
    const { id: skillId} = payload;
    return await request(`api/skills/${skillId}`, DELETE, {}, {});
};

export async function updateSkillById (payload: any) {
    const { id: skillId , values } = payload;
    return await request(`api/skills/${skillId}`, PUT, values);
};