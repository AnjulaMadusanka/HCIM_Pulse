import { KeyValueObject } from "common";
import { SessionUser } from "modules/auth/auth.dto";

export interface ReportExportDto {
    email: string;
    dateRange:KeyValueObject;
    queryOptions: KeyValueObject
}

export interface ExportOptionDto extends ReportExportDto{
    loggedUser: SessionUser;
    type: string
}

export interface ProjectCostDto {
    clientId: string;
}