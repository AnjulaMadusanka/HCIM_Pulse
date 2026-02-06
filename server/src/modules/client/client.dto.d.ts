/**
 * client related data transfer object and interfaces
 */
export interface ClientCreateDto {
    clientName: string;
}

export interface UpdateClientDto extends ClientCreateDto{
    clientId: string
}