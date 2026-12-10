import type { Firestore } from 'firebase-admin/firestore';
import { ServiceEntity } from '../../domain/entities/ServiceEntity';
import type { IServiceRepository } from '../../domain/interfaces/IServiceRepository';
import { getAdminFirestore } from '../firebaseAdmin';

export class FirestoreServiceRepository implements IServiceRepository {
  private readonly db: Firestore;

  public constructor(db?: Firestore) {
    this.db = db ?? getAdminFirestore();
  }

  public async create(service: ServiceEntity): Promise<ServiceEntity> {
    const docRef = await this.db.collection('services').add({
      date: service.date,
      content: service.content,
      createdAt: service.createdAt,
      createdBy: service.createdBy,
    });

    return new ServiceEntity({
      id: docRef.id,
      date: service.date,
      content: service.content,
      createdAt: service.createdAt,
      createdBy: service.createdBy,
    });
  }
}
