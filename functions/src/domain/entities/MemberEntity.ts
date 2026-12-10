export interface MemberEntityProps {
  uid: string;
  email: string;
  displayName: string;
}

export class MemberEntity {
  public readonly uid: string;
  public readonly email: string;
  public readonly displayName: string;

  public constructor(props: MemberEntityProps) {
    this.uid = props.uid;
    this.email = props.email;
    this.displayName = props.displayName;
  }
}
