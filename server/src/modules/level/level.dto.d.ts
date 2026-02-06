/**
 * Levels related Data Transfer Objects types & interfaces
 */
 export interface LevelCreateDto {
    levelName: string,
    shortName: string
}

export interface UpdateLevelDto extends LevelCreateDto {
    levelId: string;
}