export interface CreateTargetDto {
    divisionId: string;
    date: number;
    value: number;
}

export interface UpdateTargetDto extends CreateTargetDto {
    id: string;
}
