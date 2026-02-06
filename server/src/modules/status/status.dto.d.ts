export interface CreateStatusDto {
    name: string;
    description: string;
    colorCode: string;
}

export interface UpdateStatusDto extends CreateStatusDto {
    id: string;
}
