import { GET, POST, PUT, DELETE, request} from "@/api/adapter";

export async function query() {
    return await request('api/levels', GET, {}, {})
};

export async function createLevel(payload:any) {
    return await request(`api/levels`, POST, payload, {});
};

export async function queryLevels(payload:any) {
    return await request(`api/levels`, GET,{},payload);
};

export async function updateLevels(payload:any) {
    const { id: levelId, values } = payload;
    return await request(`api/levels/${levelId}`, PUT, values)
};

export async function deleteLevelById(payload:any) {
    const { id: levelId } = payload
    return await request(`api/levels/${levelId}`, DELETE, {}, {})  
};