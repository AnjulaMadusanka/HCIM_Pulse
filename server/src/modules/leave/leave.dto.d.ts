export interface CreateLeaveDto {
    resourceId: string;
    startDate: number;
    endDate: number;
    description: string;
}

export interface UpdateLeaveDto extends CreateLeaveDto {
    id: string;
}
