import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import {
  REFRESH_INTERVAL_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS
} from '../../constants/student-table.constants';
import {
  StudentFilters,
  StudentStatus,
  StudentRow,
  StudentsTableViewState
} from '../../models/student.models';
import { StudentSummary } from '../../models/student-summary.models';
import { StudentsTableMaintainerService } from '../../services/students-table-maintainer-service/students-table-maintainer-service';
import {
  createEnrolmentCutoffValidator,
  createStudentDrawerForm,
  emptyStudentFormValue,
  getFieldError,
  parseInterests,
  toStudentForm
} from './students-table.form';
import {
  DrawerMode,
  FilterValueChange,
  NimbleValueElement,
  StudentDrawerForm,
  StudentFormField,
  StudentsTableRecord,
  StudentsTableSelectionChange,
  StudentsTextFilterField
} from './students-table.types';

const INITIAL_VIEW_STATE: StudentsTableViewState = {
  students: [],
  loading: true,
  errorMessage: null,
  lastUpdated: null
};

const INITIAL_SUMMARY: StudentSummary = {
  total: 0,
  alumni: 0,
  current: 0,
  upcoming: 0
};

@Injectable()
export class StudentsTableState {
  readonly pageTitle = 'Students Overview';
  readonly refreshIntervalOptions = REFRESH_INTERVAL_OPTIONS;
  readonly statusOptions = STATUS_OPTIONS;

  private readonly studentsTableMaintainerService = inject(
    StudentsTableMaintainerService
  );
  private readonly createEnrolmentDateValidator = createEnrolmentCutoffValidator();

  readonly draftFilters = signal<StudentFilters>(
    this.studentsTableMaintainerService.getCurrentFilters()
  );
  readonly draftRefreshInterval = signal<number>(
    this.studentsTableMaintainerService.getCurrentRefreshInterval()
  );

  readonly viewState = toSignal(this.studentsTableMaintainerService.viewState$, {
    initialValue: INITIAL_VIEW_STATE
  });
  readonly summary = toSignal(this.studentsTableMaintainerService.summary$, {
    initialValue: INITIAL_SUMMARY
  });

  readonly deleteInProgressStudentId = signal<string | null>(null);
  readonly selectedRecordIds = signal<readonly string[]>([]);
  readonly drawerMode = signal<DrawerMode | null>(null);
  readonly drawerStudentId = signal<string | null>(null);
  readonly studentForm: StudentDrawerForm = createStudentDrawerForm();
  readonly drawerErrorMessage = signal<string | null>(null);
  readonly drawerSaving = signal(false);
  readonly currentRefreshLabel = computed(
    () =>
      this.refreshIntervalOptions.find(
        (option) => option.value === this.draftRefreshInterval()
      )?.label ?? 'Custom'
  );
  readonly lastUpdatedLabel = computed(() => {
    const lastUpdated = this.viewState().lastUpdated;

    if (!lastUpdated) {
      return 'Waiting for first sync';
    }

    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit'
    }).format(lastUpdated);
  });
  readonly nimbleRows = computed<StudentsTableRecord[]>(() =>
    this.viewState().students.map((student) => this.toTableRecord(student))
  );
  readonly hasRows = computed(() => this.viewState().students.length > 0);
  readonly selectedStudents = computed(() => {
    const selectedIds = new Set(this.selectedRecordIds());

    return this.viewState().students.filter((student) => selectedIds.has(student.id));
  });
  readonly selectedCount = computed(() => this.selectedStudents().length);
  readonly selectedCountLabel = computed(() => {
    const count = this.selectedCount();

    return count === 1 ? '1 record' : `${count} records`;
  });
  readonly canViewSelected = computed(() => this.selectedCount() === 1);
  readonly canEditSelected = computed(() => this.selectedCount() === 1);
  readonly canDeleteSelected = computed(() => this.selectedCount() === 1);
  readonly selectedNamesLabel = computed(() => {
    const names = this.selectedStudents().map((student) => student.name);

    if (names.length <= 3) {
      return names.join(', ');
    }

    return `${names.slice(0, 3).join(', ')} +${names.length - 3} more`;
  });
  readonly selectedStudent = computed(() =>
    this.viewState().students.find(
      (student) => student.id === this.drawerStudentId()
    ) ?? null
  );
  readonly isDrawerOpen = computed(() => this.drawerMode() !== null);
  readonly filteredRowLabel = computed(() =>
    this.hasRows() ? `${this.summary().total} visible rows` : 'No rows in view'
  );

  constructor() {
    effect(() => {
      const currentSelection = this.selectedRecordIds();
      const visibleIds = new Set(this.viewState().students.map((student) => student.id));
      const nextSelection = currentSelection.filter((id) => visibleIds.has(id));

      if (!this.haveSameRecordIds(currentSelection, nextSelection)) {
        this.selectedRecordIds.set(nextSelection);
      }
    });
  }

  updateTextFilterChange(change: FilterValueChange<StudentsTextFilterField>): void {
    this.setDraftFilter(change.field, change.value);
  }

  updateDateFilterChange(change: FilterValueChange<'enrolmentDateValue'>): void {
    this.setDraftFilter(change.field, change.value);
  }

  updateTextFilter(
    field: keyof Pick<StudentFilters, 'studentNameValue' | 'departmentValue'>,
    element: NimbleValueElement
  ): void {
    this.updateTextFilterChange({ field, value: element.value ?? '' });
  }

  updateDateFilter(
    field: keyof Pick<StudentFilters, 'enrolmentDateOperator' | 'enrolmentDateValue'>,
    element: NimbleValueElement
  ): void {
    this.updateDateFilterChange({
      field: field as 'enrolmentDateValue',
      value: element.value ?? ''
    });
  }

  resetFilters(): void {
    const currentRefreshInterval =
      this.studentsTableMaintainerService.getCurrentRefreshInterval();

    this.draftFilters.set({
      studentNameOperator: 'equals',
      studentNameValue: '',
      departmentOperator: 'equals',
      departmentValue: '',
      enrolmentDateOperator: 'before',
      enrolmentDateValue: ''
    });
    this.draftRefreshInterval.set(currentRefreshInterval);
    this.studentsTableMaintainerService.updateFilters(this.draftFilters());
  }

  updateRefreshIntervalValue(parsedValue: number): void {
    if (parsedValue === this.draftRefreshInterval()) {
      return;
    }

    this.draftRefreshInterval.set(parsedValue);
    this.studentsTableMaintainerService.updateRefreshInterval(parsedValue);
  }

  updateRefreshInterval(element: NimbleValueElement): void {
    this.updateRefreshIntervalValue(
      Number(element.value ?? REFRESH_INTERVAL_OPTIONS[0].value)
    );
  }

  handleSelectionChange(detail: StudentsTableSelectionChange): void {
    this.selectedRecordIds.set([...detail.selectedRecordIds]);
  }

  openViewDrawerFromSelection(): void {
    const studentId = this.getSingleSelectedRecordId();

    if (!studentId) {
      return;
    }

    this.openViewDrawer(studentId);
  }

  openEditDrawerFromSelection(): void {
    const studentId = this.getSingleSelectedRecordId();

    if (!studentId) {
      return;
    }

    this.openEditDrawer(studentId);
  }

  openDeleteDrawerFromSelection(): void {
    const studentId = this.getSingleSelectedRecordId();

    if (!studentId) {
      return;
    }

    this.openDeleteDrawer(studentId);
  }

  clearSelection(): void {
    if (!this.selectedRecordIds().length) {
      return;
    }

    this.selectedRecordIds.set([]);
  }

  openCreateDrawer(): void {
    this.drawerMode.set('create');
    this.drawerStudentId.set(null);
    this.applyCreateEnrolmentDateValidation();
    this.studentForm.reset(emptyStudentFormValue(), { emitEvent: false });
    this.studentForm.markAsPristine();
    this.studentForm.markAsUntouched();
    this.drawerErrorMessage.set(null);
  }

  openViewDrawer(studentId?: string): void {
    const student = this.findStudent(studentId);

    if (!student) {
      return;
    }

    this.drawerMode.set('view');
    this.drawerStudentId.set(student.id);
    this.clearCreateEnrolmentDateValidation();
    this.studentForm.reset(toStudentForm(student), { emitEvent: false });
    this.studentForm.markAsPristine();
    this.studentForm.markAsUntouched();
    this.drawerErrorMessage.set(null);
  }

  openEditDrawer(studentId?: string): void {
    const student = this.findStudent(studentId);

    if (!student) {
      return;
    }

    this.drawerMode.set('edit');
    this.drawerStudentId.set(student.id);
    this.clearCreateEnrolmentDateValidation();
    this.studentForm.reset(toStudentForm(student), { emitEvent: false });
    this.studentForm.markAsPristine();
    this.studentForm.markAsUntouched();
    this.drawerErrorMessage.set(null);
  }

  openDeleteDrawer(studentId?: string): void {
    const student = this.findStudent(studentId);

    if (!student) {
      return;
    }

    this.drawerMode.set('delete');
    this.drawerStudentId.set(student.id);
    this.clearCreateEnrolmentDateValidation();
    this.studentForm.reset(toStudentForm(student), { emitEvent: false });
    this.studentForm.markAsPristine();
    this.studentForm.markAsUntouched();
    this.drawerErrorMessage.set(null);
  }

  closeDrawer(): void {
    this.drawerMode.set(null);
    this.drawerStudentId.set(null);
    this.drawerErrorMessage.set(null);
    this.drawerSaving.set(false);
    this.studentForm.markAsPristine();
    this.studentForm.markAsUntouched();
  }

  updateStudentFormField(
    field: keyof ReturnType<StudentsTableState['studentForm']['getRawValue']>,
    element: NimbleValueElement
  ): void {
    this.updateStudentFormFieldValue(field, element.value ?? '');
  }

  updateStudentFormFieldValue(
    field: keyof ReturnType<StudentsTableState['studentForm']['getRawValue']>,
    value: string
  ): void {
    this.studentForm.controls[field].setValue(value);
    this.studentForm.controls[field].markAsDirty();
    this.studentForm.controls[field].markAsTouched();
    this.drawerErrorMessage.set(null);
  }

  submitDrawer(): void {
    const mode = this.drawerMode();

    if (!mode) {
      return;
    }

    if (mode === 'delete') {
      this.confirmDeleteFromDrawer();
      return;
    }

    if (mode === 'view') {
      this.closeDrawer();
      return;
    }

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      this.drawerErrorMessage.set('Fix the highlighted form fields before saving.');
      return;
    }

    const form = this.studentForm.getRawValue();
    const studentPayload = {
      name: form.name.trim(),
      department: form.department.trim(),
      enrolmentDate: form.enrolmentDate,
      status: form.status as StudentStatus
    };
    const interests = parseInterests(form.interestsText);

    this.drawerSaving.set(true);
    this.drawerErrorMessage.set(null);

    const request: Observable<unknown> =
      mode === 'create'
        ? this.studentsTableMaintainerService.createStudent(studentPayload, interests)
        : this.studentsTableMaintainerService.updateStudent(
            {
              id: form.id,
              ...studentPayload
            },
            interests
          );

    request
      .pipe(finalize(() => this.drawerSaving.set(false)))
      .subscribe({
        next: () => this.closeDrawer(),
        error: () => {
          this.drawerErrorMessage.set('Unable to save the student right now.');
        }
      });
  }

  confirmDeleteFromDrawer(): void {
    const studentId = this.drawerStudentId();

    if (!studentId) {
      return;
    }

    this.drawerSaving.set(true);
    this.drawerErrorMessage.set(null);
    this.deleteInProgressStudentId.set(studentId);

    this.studentsTableMaintainerService
      .deleteStudent(studentId)
      .pipe(
        finalize(() => {
          this.drawerSaving.set(false);
          this.deleteInProgressStudentId.set(null);
        })
      )
      .subscribe({
        next: () => this.closeDrawer(),
        error: () => {
          this.drawerErrorMessage.set('Unable to delete the student right now.');
        }
      });
  }

  drawerErrorText(): string | null {
    return this.drawerErrorMessage();
  }

  fieldError(field: StudentFormField): string | null {
    return getFieldError(this.studentForm, field);
  }

  private applyCreateEnrolmentDateValidation(): void {
    this.studentForm.controls.enrolmentDate.addValidators(
      this.createEnrolmentDateValidator
    );
    this.studentForm.controls.enrolmentDate.updateValueAndValidity({
      emitEvent: false
    });
  }

  private clearCreateEnrolmentDateValidation(): void {
    this.studentForm.controls.enrolmentDate.removeValidators(
      this.createEnrolmentDateValidator
    );
    this.studentForm.controls.enrolmentDate.updateValueAndValidity({
      emitEvent: false
    });
  }

  private findStudent(studentId?: string): StudentRow | undefined {
    const recordId = studentId ?? this.getSingleSelectedRecordId();

    return this.viewState().students.find((item) => item.id === recordId);
  }

  private setDraftFilter(field: keyof StudentFilters, value: string): void {
    this.draftFilters.update((current) => ({
      ...current,
      [field]: value
    }));
    this.studentsTableMaintainerService.updateFilters(this.draftFilters());
  }

  private toTableRecord(student: StudentRow): StudentsTableRecord {
    return {
      id: student.id,
      name: student.name,
      nameHref: `#student-${student.id}`,
      department: student.department,
      interestsDisplay: student.interests.join(', '),
      enrolmentDate: student.enrolmentDate,
      statusLabel: STATUS_LABELS[student.status],
      actionsLabel: 'Open menu'
    };
  }

  private getSingleSelectedRecordId(): string | null {
    return this.selectedRecordIds().length === 1 ? this.selectedRecordIds()[0] ?? null : null;
  }

  private haveSameRecordIds(
    currentIds: readonly string[],
    nextIds: readonly string[]
  ): boolean {
    return currentIds.length === nextIds.length
      && currentIds.every((id, index) => id === nextIds[index]);
  }
}


