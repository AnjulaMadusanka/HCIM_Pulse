import { ModelAttributes, BuildOptions, Model } from "sequelize";

export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>

interface KeyValueObject {
    [key: string]: any;
}

/* We need to declare an interface for our model,
   that is basically what our class would be */
interface DBModel extends Model {
    readonly id: number;
}

/* Need to declare the static model so `findOne` etc. 
   use correct types. */
export type DBModelStatic = typeof Model & {
    new (values?: object, options?: BuildOptions): DBModel;
};

interface DBModelClass {
    innerDao: DBModelStatic;
    schema: ModelAttributes;
}
