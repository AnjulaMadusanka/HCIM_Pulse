/**
 * Skills related Data transfer Object types and interface
 */
export interface SkillCreateDto {
    skillName: string;
}

export interface UpdateSkillDto extends SkillCreateDto{
    skillId: string;
}