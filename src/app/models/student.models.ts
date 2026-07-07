export type StudentStatus =
  | 'alumni'
  | 'recentPassOut'
  | 'currentStudent'
  | 'upcoming';

export interface StudentRecord {
  id?: string | null;
  name: string;
  department: string;
  enrolmentDate: string;
  status: StudentStatus;
}

export interface StudentInterestRecord {
  studentId: string;
  interests: string[];
}

export interface StudentRow extends StudentRecord {
  id: string;
  interests: string[];
}

export interface StudentDetailsRecord extends StudentRecord {
  id: string;
  interests: string[];
}

export type TextFilterOperator = 'equals' | 'notEquals';
export type DateFilterOperator = 'before' | 'after';

export interface StudentFilters {
  studentNameOperator: TextFilterOperator;
  studentNameValue: string;
  departmentOperator: TextFilterOperator;
  departmentValue: string;
  enrolmentDateOperator: DateFilterOperator;
  enrolmentDateValue: string;
}

export interface StudentsTableViewState {
  students: StudentRow[];
  loading: boolean;
  errorMessage: string | null;
  lastUpdated: Date | null;
}



