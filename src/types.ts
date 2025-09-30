// types.ts

export interface User {
  Name: string;
  MobileNumber: string;
  Email: string;
  CompanyCollege: string;
  ContactAddress: string;
  Password: string;
  ParticipantType: "Student" | "Employee";
}

export interface Event {
  EventID: string;
  EventName: string;
  EventTopic: string;
  EventDate: string;
  EventTime?: string;
  Speaker?: string;
  UserReferenceID?: string;
  pyGUID?: string;
}

export interface Registration {
  EventID: string;
}

export interface OAuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}
