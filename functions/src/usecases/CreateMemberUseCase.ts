import type { CreateMemberInputDTO, MemberOutputDTO } from '../domain/dtos/MemberDTO';
import { DomainError } from '../domain/errors/DomainError';
import type { IMemberRepository } from '../domain/interfaces/IMemberRepository';
import { withTelemetrySpan } from '../observability/telemetry';

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class CreateMemberUseCase {
  private readonly memberRepository: IMemberRepository;

  public constructor(memberRepository: IMemberRepository) {
    this.memberRepository = memberRepository;
  }

  public async execute(input: CreateMemberInputDTO): Promise<MemberOutputDTO> {
    return withTelemetrySpan(
      'CreateMemberUseCase.execute',
      { requestedByUid: input.requestedByUid },
      async (): Promise<MemberOutputDTO> => {
        const email: string = input.email.trim().toLowerCase();
        const password: string = input.password;
        const displayName: string = (input.displayName ?? '').trim();

        if (!SIMPLE_EMAIL_REGEX.test(email)) {
          throw new DomainError('VALIDATION_ERROR', 'Informe um endereço de e-mail válido.', 400);
        }

        if (password.length < 6) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'A senha deve possuir no mínimo 6 caracteres.',
            400,
          );
        }

        const member = await this.memberRepository.createMember({
          email,
          password,
          displayName,
        });

        return {
          uid: member.uid,
          email: member.email,
          displayName: member.displayName,
        };
      },
    );
  }
}
