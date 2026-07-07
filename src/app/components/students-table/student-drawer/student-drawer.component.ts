import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output
} from '@angular/core';
import { STATUS_OPTIONS } from '../../../constants/student-table.constants';
import { StudentRow } from '../../../models/student.models';
import {
  getEarliestAllowedEnrolmentDate,
  getFieldError
} from '../students-table.form';
import {
  DrawerMode,
  FilterValueChange,
  StudentDrawerForm,
  StudentFormField
} from '../students-table.types';

type NimbleValueLike = Element & { value?: string };

@Component({
  selector: 'app-student-drawer',
  templateUrl: './student-drawer.component.html',
  styleUrl: './student-drawer.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentDrawerComponent {
  readonly mode = input<DrawerMode | null>(null);
  readonly selectedStudent = input<StudentRow | null>(null);
  readonly studentForm = input.required<StudentDrawerForm>();
  readonly drawerSaving = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly statusOptions = input(STATUS_OPTIONS);

  readonly close = output<void>();
  readonly submit = output<void>();
  readonly openDelete = output<string>();
  readonly formFieldChange = output<
    FilterValueChange<
      'name' | 'department' | 'enrolmentDate' | 'status' | 'interestsText'
    >
  >();

  readonly isOpen = computed(() => this.mode() !== null);
  readonly earliestCreateEnrolmentDate = getEarliestAllowedEnrolmentDate();
  readonly isReadOnly = computed(() => this.mode() === 'view');
  readonly drawerTitle = computed(() => {
    switch (this.mode()) {
      case 'create':
        return 'Add student';
      case 'view':
        return 'View student';
      case 'edit':
        return 'Edit student';
      case 'delete':
        return 'Delete student';
      default:
        return '';
    }
  });
  readonly drawerPrimaryLabel = computed(() => {
    switch (this.mode()) {
      case 'create':
        return this.drawerSaving() ? 'Creating...' : 'Create student';
      case 'edit':
        return this.drawerSaving() ? 'Saving...' : 'Save changes';
      case 'delete':
        return this.drawerSaving() ? 'Deleting...' : 'Delete student';
      default:
        return '';
    }
  });
  readonly drawerSummary = computed(() => {
    const student = this.selectedStudent();
    const mode = this.mode();

    if (mode === 'create') {
      return 'Create a new student record and seed their interests in one step.';
    }

    if (!student) {
      return 'Student details are unavailable right now.';
    }

    if (mode === 'view') {
      return `Review ${student.name}'s record, department, enrolment date, and interests.`;
    }

    if (mode === 'edit') {
      return `Update ${student.name}'s record, department, enrolment date, and interests.`;
    }

    return `This will permanently remove ${student.name} and their interests from the mock server.`;
  });
  readonly drawerDeleteDetails = computed(() => {
    const student = this.selectedStudent();
    return student
      ? `${student.name} - ${student.department} - ${student.enrolmentDate}`
      : '';
  });
  readonly drawerToneClass = computed(() =>
    this.mode() === 'delete'
      ? 'drawer-panel drawer-panel-delete'
      : 'drawer-panel drawer-panel-edit'
  );

  readValue(element: Element): string {
    return (element as NimbleValueLike).value ?? '';
  }

  fieldError(field: StudentFormField): string | null {
    return getFieldError(this.studentForm(), field);
  }
}
