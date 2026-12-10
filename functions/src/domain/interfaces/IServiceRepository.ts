import type { ServiceEntity } from '../entities/ServiceEntity';

export interface IServiceRepository {
  create(service: ServiceEntity): Promise<ServiceEntity>;
}
