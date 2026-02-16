
export type RoomID = '417' | '418' | '419' | '420' | '421' | '422' | '423' | '424' | '425' | '426' | '427' | '428' | '429' | 'Ward';

export interface Reminder {
  id: string;
  title: string;
  room: RoomID;
  dueTime?: string;
  createdAt: number;
  completedAt?: number;
  isCompleted: boolean;
}

export interface WardState {
  reminders: Reminder[];
}
