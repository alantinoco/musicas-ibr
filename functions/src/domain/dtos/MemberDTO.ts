export interface CreateMemberInputDTO {
  email: string;
  password: string;
  displayName?: string;
  requestedByUid: string;
}

export interface MemberOutputDTO {
  uid: string;
  email: string;
  displayName: string;
}
