export interface ServiceEntityProps {
  id?: string;
  date: string;
  content: string;
  createdAt: string;
  createdBy: string;
}

export class ServiceEntity {
  public readonly id?: string;
  public readonly date: string;
  public readonly content: string;
  public readonly createdAt: string;
  public readonly createdBy: string;

  public constructor(props: ServiceEntityProps) {
    this.id = props.id;
    this.date = props.date;
    this.content = props.content;
    this.createdAt = props.createdAt;
    this.createdBy = props.createdBy;
  }
}
