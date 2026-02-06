import { DataTypes, QueryInterface } from "sequelize";
import Resource from "../models/resource";

export async function up(query: QueryInterface): Promise<any> {
  try {
    return query.addColumn(Resource.TABLE_NAME, "status_option",{
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    })
  } catch (error) {
    return Promise.reject(error);
  }
};

export async function down(query:QueryInterface): Promise<any> {
  try {
    return query.removeColumn(Resource.TABLE_NAME, "status_option");
  } catch (error) {
    return Promise.reject(error);
  } 
};