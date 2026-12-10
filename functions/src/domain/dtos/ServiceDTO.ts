export interface CreateServiceInputDTO {
  content: string;
  requestedByUid: string;
}

export interface ServiceOutputDTO {
  id: string;
  date: string;
  content: string;
  createdAt: string;
}
