import type { MemberEntity } from '../entities/MemberEntity';

export interface CreateAuthUserParamsDTO {
  email: string;
  password: string;
  displayName: string;
}

export interface IMemberRepository {
  createMember(params: CreateAuthUserParamsDTO): Promise<MemberEntity>;
}
