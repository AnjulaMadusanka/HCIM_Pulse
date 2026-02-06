export interface CreateResourceDto {
    name: string;
    divisionId: string;
    levelId: string;
    skillIds: Array<string>;
    isNewResource: boolean;
    email: string;
    location: string;
    address: string;
    phoneNo: string;
    costPerDay: number;
    recruitementDate: number | null;
    contractStartDate: number | null;
    contractEndDate: number | null;
    contractType: any;
    salary: any;
    employeeTypeId: string;
    shore: string;
    staffCare: string;
}

export interface UpdateResourceDto extends CreateResourceDto {
    resourceId: string;
}

export interface BulkResource {
    name: string | null;
    employeeType: string | null;
    division: string | null;
    level: string | null;
    shore: string | null;
    email: string | null;
    location: string | null;
    address: string | null;
    phoneNumber: string | null;
    costPerDay: number ;
    skills: any;
    cmStartDate: number | null ;
    contractEndDate: number | null;
    staffCare: string | null ;  
    rate: number | null ;
    rateType: string | null;
}
