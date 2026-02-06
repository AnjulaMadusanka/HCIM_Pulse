export interface AuditLogDto {
  recordId: string;
  nextStateData: JSON;
  prevStateData: JSON | null;
  createdBy: string;
  createdAt: number;
  updatedAt: number | null;
  updatedBy: string | null;
}
