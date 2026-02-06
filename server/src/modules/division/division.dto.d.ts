export interface CreateDivisionDto {
    name: string;
}

export interface UpdateDivisionDto extends CreateDivisionDto {
    id: string;
}
