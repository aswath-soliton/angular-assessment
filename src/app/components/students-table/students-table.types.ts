import { FormControl, FormGroup } from '@angular/forms';
import type { TableRowSelectionEventDetail } from '@ni/nimble-components/dist/esm/table/types';
import { StudentFilters } from '../../models/student.models';

export interface StudentsTableRecord {
  id: string;
  name: string;
  nameHref: string;
  department: string;
  interestsDisplay: string;
  enrolmentDate: string;
  statusLabel: string;
  actionsLabel: string;
}

export interface NimbleValueElement extends Element {
  value?: string;
}

export interface NimbleTableElement extends Element {
  setData(data: readonly StudentsTableRecord[]): Promise<void>;
  setSelectedRecordIds(recordIds: readonly string[]): Promise<void>;
}

export type DrawerMode = 'create' | 'view' | 'edit' | 'delete';

export interface StudentFormValue {
  id: string;
  name: string;
  department: string;
  enrolmentDate: string;
  status: string;
  interestsText: string;
}

export type StudentDrawerForm = FormGroup<{
  id: FormControl<string>;
  name: FormControl<string>;
  department: FormControl<string>;
  enrolmentDate: FormControl<string>;
  status: FormControl<string>;
  interestsText: FormControl<string>;
}>;

export type StudentFormField =
  | 'name'
  | 'department'
  | 'enrolmentDate'
  | 'status'
  | 'interestsText';

export type StudentsTextFilterField = keyof Pick<
  StudentFilters,
  'studentNameValue' | 'departmentValue'
>;

export interface FilterValueChange<TField extends string> {
  field: TField;
  value: string;
}

export type StudentsTableSelectionChange = TableRowSelectionEventDetail;
