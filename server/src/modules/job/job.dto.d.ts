export interface CreateJobDto {
    clientId: string;
    accountManagerId: string;
    rate: string;
    startDate: number;
    endDate: number;
    interviewDate: number;
    resourceId: string;
    returnPercentage: number;
    skillIds: any[];
    statusId: string;
    expectedEndDate: number;
    clientContact: string;
    comments: string;
    grossProfit: number;
    jobLocation: string;
    remoteWorking: string;
    monthlyAllocation: number;
}

export interface UpdateJobDto extends CreateJobDto {
    id: string;
}
