import { Effect, Reducer } from "umi";
import {
    query as fetchAllEmpTypes
} from "@/services/employeeType";

export type EmpTypeModelState = {
    empTypeList?: any[];
};

export type EmpTypeModelType = {
    namespace: "type";
    state: EmpTypeModelState;
    effects: {
        fetchAll: Effect;
    };
    reducers: {
        saveEmpTypeList: Reducer<EmpTypeModelState>;
    };
};

const EmpTypesModel: EmpTypeModelType = {
    namespace: "type",
    state: {
        empTypeList: []
    },
    effects: {
        *fetchAll({ payload }, { call, put}) {
            const response = yield call(fetchAllEmpTypes);
            const { data }  =  response?.data;
            if(response?.status === 200) {
                yield put({
                    type: "saveEmpTypeList",
                    payload: data
                })
            }
        }
    },
    reducers: {
        saveEmpTypeList(state, { payload }) {
            return {
                ...state,
                empTypeList: payload
            }
        }
    },
};

export default EmpTypesModel;