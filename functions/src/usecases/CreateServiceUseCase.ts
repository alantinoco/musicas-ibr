import type { CreateServiceInputDTO, ServiceOutputDTO } from '../domain/dtos/ServiceDTO';
import { ServiceEntity } from '../domain/entities/ServiceEntity';
import { DomainError } from '../domain/errors/DomainError';
import type { IServiceRepository } from '../domain/interfaces/IServiceRepository';
import { withTelemetrySpan } from '../observability/telemetry';

export class CreateServiceUseCase {
  private readonly serviceRepository: IServiceRepository;

  public constructor(serviceRepository: IServiceRepository) {
    this.serviceRepository = serviceRepository;
  }

  public async execute(input: CreateServiceInputDTO): Promise<ServiceOutputDTO> {
    return withTelemetrySpan(
      'CreateServiceUseCase.execute',
      { requestedByUid: input.requestedByUid },
      async (): Promise<ServiceOutputDTO> => {
        const content: string = input.content.trim();

        if (!content) {
          throw new DomainError('VALIDATION_ERROR', 'O conteúdo do culto não pode estar vazio.', 400);
        }

        if (content.length > 50000) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'O texto do culto excede o limite permitido (50.000 caracteres).',
            400,
          );
        }

        const nowIso: string = new Date().toISOString();

        const entity = new ServiceEntity({
          date: nowIso,
          content,
          createdAt: nowIso,
          createdBy: input.requestedByUid,
        });

        const created: ServiceEntity = await this.serviceRepository.create(entity);

        return {
          id: created.id ?? '',
          date: created.date,
          content: created.content,
          createdAt: created.createdAt,
        };
      },
    );
  }
}
