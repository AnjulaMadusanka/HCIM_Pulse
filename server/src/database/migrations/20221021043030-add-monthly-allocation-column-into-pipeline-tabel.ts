'use strict'; 
import { DataTypes, QueryInterface } from "sequelize";
import Job from "../models/job";

export async function up(query: QueryInterface): Promise<any> {
  try {
    return query.addColumn(Job.TABLE_NAME, "monthly_allocation",{
      type: DataTypes.DECIMAL(4,2),
      allowNull: false,
      defaultValue: 0.0,
    })
  } catch (error) {
    return Promise.reject(error);
  }
};

export async function down(query:QueryInterface): Promise<any> {
  try {
    return query.removeColumn(Job.TABLE_NAME, "monthly_allocation");
  } catch (error) {
    return Promise.reject(error);
  } 
};