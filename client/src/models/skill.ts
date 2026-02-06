import type { Effect, Reducer } from 'umi';
import {
  query as querySkillList,
  create as createSkill,
  deleteSkillById,
  updateSkillById,
} from '@/services/skill';
import { message } from 'antd';

export type Skill = {
  id?: string;
  name: string;
};

export type SkillModelState = {
  skills?: any[];
  skillList?: any[];
};

export type SkillModelType = {
  namespace: 'skill';
  state: SkillModelState;
  effects: {
    create: Effect;
    delete: Effect;
    update: Effect;
    fetchSkillList: Effect;
  };
  reducers: {
    updateSkills: Reducer<SkillModelState>;
    saveSkillList: Reducer<SkillModelState>;
  };
};

const SKillModel: SkillModelType = {
  namespace: 'skill',
  state: {
    skills: [],
    skillList: [],
  },
  effects: {
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createSkill, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateSkills',
          payload: data,
        });
        message.success('Skill Created Successfully');
        if (onComplete) {
          onComplete(data);
        }
      }      
    },
    *delete({ payload, onComplete }, { call, put }) {
      const res = yield call(deleteSkillById, payload);
      if (res.status === 200) {
        message.success('Skill Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updateSkillById, payload);
      if (response.status === 200) {
        const { updatedSkill } = response.data;
        yield put({
          type: 'updateSkills',
          payload: updatedSkill,
        });
        message.success('Skill Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *fetchSkillList(_, { call, put }) {
      const res = yield call(querySkillList);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveSkillList',
          payload: data,
        });
      }
    },
  },
  reducers: {
    updateSkills(state, { payload }) {
      const createdSkill = payload || {};
      let skills = state && state.skills ? state.skills : [];
      skills = [...skills, createdSkill];
      return {
        ...state,
        skills,
      };
    },
    saveSkillList(state, { payload }) {
      return {
        ...state,
        skillList: payload,
      };
    },
  },
};

export default SKillModel;
