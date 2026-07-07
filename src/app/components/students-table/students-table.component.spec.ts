import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import {
  StudentFilters,
  StudentRow,
  StudentsTableViewState
} from '../../models/student.models';
import { StudentSummary } from '../../models/student-summary.models';
import { StudentsTableMaintainerService } from '../../services/students-table-maintainer-service/students-table-maintainer-service';
import { StudentsTableComponent } from './students-table.component';
import { StudentsTableState } from './students-table.state';
import { NimbleValueElement } from './students-table.types';

class MockNimbleTableElement extends HTMLElement {
  setData(): Promise<void> {
    return Promise.resolve();
  }

  setSelectedRecordIds(): Promise<void> {
    return Promise.resolve();
  }
}

if (!customElements.get('nimble-table')) {
  customElements.define('nimble-table', MockNimbleTableElement);
}

class StudentsTableMaintainerServiceStub {
  readonly viewStateSubject = new BehaviorSubject<StudentsTableViewState>({
    students: [],
    loading: false,
    errorMessage: null,
    lastUpdated: null
  });
  readonly summarySubject = new BehaviorSubject<StudentSummary>({
    total: 0,
    alumni: 0,
    current: 0,
    upcoming: 0
  });

  readonly viewState$ = this.viewStateSubject.asObservable();
  readonly summary$ = this.summarySubject.asObservable();

  updateFilters = jasmine.createSpy('updateFilters');
  updateRefreshInterval = jasmine.createSpy('updateRefreshInterval');
  createStudent = jasmine
    .createSpy('createStudent')
    .and.returnValue(of({ id: 'created' }));
  updateStudent = jasmine
    .createSpy('updateStudent')
    .and.returnValue(of([{ id: '1' }, { studentId: '1', interests: [] }]));
  deleteStudent = jasmine
    .createSpy('deleteStudent')
    .and.returnValue(of(void 0));

  private currentFilters: StudentFilters = {
    studentNameOperator: 'equals',
    studentNameValue: '',
    departmentOperator: 'equals',
    departmentValue: '',
    enrolmentDateOperator: 'before',
    enrolmentDateValue: ''
  };
  private currentRefreshInterval = 5000;

  getCurrentFilters(): StudentFilters {
    return this.currentFilters;
  }

  getCurrentRefreshInterval(): number {
    return this.currentRefreshInterval;
  }

  setCurrentRefreshInterval(interval: number): void {
    this.currentRefreshInterval = interval;
  }
}

describe('StudentsTableComponent', () => {
  let fixture: ComponentFixture<StudentsTableComponent>;
  let component: StudentsTableComponent;
  let state: StudentsTableState;
  let service: StudentsTableMaintainerServiceStub;

  const student: StudentRow = {
    id: 'ST-1001',
    name: 'Aanya Rao',
    department: 'Computer Science',
    enrolmentDate: '2022-08-15',
    interests: ['Machine Learning', 'Robotics'],
    status: 'currentStudent'
  };

  const secondStudent: StudentRow = {
    id: 'ST-1002',
    name: 'Mira Sen',
    department: 'ECE',
    enrolmentDate: '2024-01-10',
    interests: ['Signals'],
    status: 'currentStudent'
  };

  function valueElement(value: string): NimbleValueElement {
    const element = document.createElement('div');
    element.setAttribute('value', value);

    return Object.assign(element, { value });
  }

  function isoDateYearsAgo(years: number): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date.toISOString().slice(0, 10);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentsTableComponent],
      providers: [
        {
          provide: StudentsTableMaintainerService,
          useClass: StudentsTableMaintainerServiceStub
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentsTableComponent);
    component = fixture.componentInstance;
    state = component.state;
    service = TestBed.inject(
      StudentsTableMaintainerService
    ) as unknown as StudentsTableMaintainerServiceStub;
    service.viewStateSubject.next({
      students: [student],
      loading: false,
      errorMessage: null,
      lastUpdated: new Date('2026-06-18T10:15:30')
    });
    service.summarySubject.next({
      total: 1,
      alumni: 0,
      current: 1,
      upcoming: 0
    });

    fixture.detectChanges();
  });

  it('creates the component and exposes the loaded row count', () => {
    expect(component).toBeTruthy();
    expect(state.hasRows()).toBe(true);
    expect(state.filteredRowLabel()).toBe('1 visible rows');
    expect(state.nimbleRows()).toEqual([
      jasmine.objectContaining({
        id: 'ST-1001',
        nameHref: '#student-ST-1001',
        interestsDisplay: 'Machine Learning, Robotics',
        statusLabel: 'Current Student'
      })
    ]);
  });

  it('resets filters and keeps the current refresh interval', () => {
    service.setCurrentRefreshInterval(10000);
    state.draftFilters.set({
      studentNameOperator: 'equals',
      studentNameValue: 'Mira',
      departmentOperator: 'equals',
      departmentValue: 'Business',
      enrolmentDateOperator: 'before',
      enrolmentDateValue: '2024-01-01'
    });
    state.draftRefreshInterval.set(30000);

    state.resetFilters();

    expect(state.draftFilters()).toEqual({
      studentNameOperator: 'equals',
      studentNameValue: '',
      departmentOperator: 'equals',
      departmentValue: '',
      enrolmentDateOperator: 'before',
      enrolmentDateValue: ''
    });
    expect(state.draftRefreshInterval()).toBe(10000);
    expect(service.updateFilters).toHaveBeenCalledWith(state.draftFilters());
    expect(service.updateRefreshInterval).not.toHaveBeenCalled();
  });

  it('updates text, date, and refresh filters through the service', () => {
    state.updateTextFilter('studentNameValue', valueElement('Leah'));
    state.updateDateFilter('enrolmentDateValue', valueElement('2025-01-01'));
    state.updateRefreshInterval(valueElement('10000'));

    expect(state.draftFilters().studentNameValue).toBe('Leah');
    expect(state.draftFilters().enrolmentDateValue).toBe('2025-01-01');
    expect(state.draftRefreshInterval()).toBe(10000);
    expect(service.updateFilters).toHaveBeenCalledTimes(2);
    expect(service.updateRefreshInterval).toHaveBeenCalledWith(10000);
  });

  it('tracks toolbar selection state and clears it on demand', () => {
    state.handleSelectionChange({ selectedRecordIds: [student.id] });

    expect(state.selectedRecordIds()).toEqual([student.id]);
    expect(state.selectedCount()).toBe(1);
    expect(state.selectedCountLabel()).toBe('1 record');
    expect(state.selectedNamesLabel()).toBe(student.name);
    expect(state.canViewSelected()).toBe(true);
    expect(state.canEditSelected()).toBe(true);
    expect(state.canDeleteSelected()).toBe(true);

    state.clearSelection();

    expect(state.selectedRecordIds()).toEqual([]);
    expect(state.selectedCount()).toBe(0);
  });

  it('opens view, edit, and delete actions from a single selected row in the toolbar', () => {
    state.handleSelectionChange({ selectedRecordIds: [student.id] });

    state.openViewDrawerFromSelection();

    expect(state.drawerMode()).toBe('view');
    expect(state.drawerStudentId()).toBe(student.id);

    state.openEditDrawerFromSelection();

    expect(state.drawerMode()).toBe('edit');
    expect(state.drawerStudentId()).toBe(student.id);

    state.openDeleteDrawerFromSelection();

    expect(state.drawerMode()).toBe('delete');
    expect(state.drawerStudentId()).toBe(student.id);
  });

  it('disables toolbar actions for multi-select', () => {
    service.viewStateSubject.next({
      students: [student, secondStudent],
      loading: false,
      errorMessage: null,
      lastUpdated: new Date('2026-06-18T10:15:30')
    });
    fixture.detectChanges();
    state.handleSelectionChange({ selectedRecordIds: [student.id, secondStudent.id] });

    expect(state.canViewSelected()).toBe(false);
    expect(state.canEditSelected()).toBe(false);
    expect(state.canDeleteSelected()).toBe(false);

    state.openViewDrawerFromSelection();

    expect(state.drawerMode()).not.toBe('view');
  });

  it('opens the create drawer with a clean form', () => {
    state.openCreateDrawer();

    expect(state.drawerMode()).toBe('create');
    expect(state.drawerStudentId()).toBeNull();
    expect(state.studentForm.getRawValue()).toEqual({
      id: '',
      name: '',
      department: '',
      enrolmentDate: '',
      status: '',
      interestsText: ''
    });
  });

  it('opens the edit drawer from the selected row id', () => {
    state.openEditDrawer(student.id);

    expect(state.drawerMode()).toBe('edit');
    expect(state.drawerStudentId()).toBe(student.id);
    expect(state.studentForm.getRawValue()).toEqual({
      id: student.id,
      name: student.name,
      department: student.department,
      enrolmentDate: student.enrolmentDate,
      status: student.status,
      interestsText: 'Machine Learning, Robotics'
    });
  });

  it('opens the delete drawer and renders the selected details', () => {
    state.openDeleteDrawer(student.id);
    fixture.detectChanges();

    expect(state.drawerMode()).toBe('delete');
    expect(
      fixture.nativeElement.querySelector('[data-testid="drawer-delete-card"]')
        .textContent
    ).toContain(student.name);
  });

  it('marks invalid create submissions and shows field errors', () => {
    state.openCreateDrawer();

    state.submitDrawer();

    expect(state.drawerErrorText()).toBe(
      'Fix the highlighted form fields before saving.'
    );
    expect(state.fieldError('name')).toBe('Student name is required.');
    expect(state.fieldError('department')).toBe('Department is required.');
    expect(state.fieldError('enrolmentDate')).toBe(
      'Enrolment date is required.'
    );
    expect(state.fieldError('status')).toBe('Status is required.');
    expect(service.createStudent).not.toHaveBeenCalled();
  });

  it('rejects create submissions with enrolment dates older than 6 years ago', () => {
    state.openCreateDrawer();
    state.updateStudentFormField('name', valueElement('New Student'));
    state.updateStudentFormField('department', valueElement('ECE'));
    state.updateStudentFormField('status', valueElement('currentStudent'));
    state.updateStudentFormField('enrolmentDate', valueElement(isoDateYearsAgo(7)));

    state.submitDrawer();

    expect(state.fieldError('enrolmentDate')).toBe(
      'Enrolment date must be on or after the date from 6 years ago.'
    );
    expect(service.createStudent).not.toHaveBeenCalled();
  });

  it('creates a student from the drawer form and trims values', () => {
    state.openCreateDrawer();
    state.updateStudentFormField('name', valueElement('  New Student  '));
    state.updateStudentFormField('department', valueElement('  ECE  '));
    state.updateStudentFormField('enrolmentDate', valueElement(isoDateYearsAgo(6)));
    state.updateStudentFormField('status', valueElement('currentStudent'));
    state.updateStudentFormField(
      'interestsText',
      valueElement(' Robotics,  AI , ')
    );

    state.submitDrawer();

    expect(service.createStudent).toHaveBeenCalledWith(
      {
        name: 'New Student',
        department: 'ECE',
        enrolmentDate: isoDateYearsAgo(6),
        status: 'currentStudent'
      },
      ['Robotics', 'AI']
    );
    expect(state.isDrawerOpen()).toBe(false);
  });

  it('updates an existing student from the edit drawer', () => {
    state.openEditDrawer(student.id);
    state.updateStudentFormField('name', valueElement('Updated Name'));
    state.updateStudentFormField(
      'department',
      valueElement('Updated Department')
    );
    state.updateStudentFormField('status', valueElement('alumni'));
    state.updateStudentFormField('interestsText', valueElement('Reading, Hiking'));

    state.submitDrawer();

    expect(service.updateStudent).toHaveBeenCalledWith(
      {
        id: student.id,
        name: 'Updated Name',
        department: 'Updated Department',
        enrolmentDate: student.enrolmentDate,
        status: 'alumni'
      },
      ['Reading', 'Hiking']
    );
    expect(state.isDrawerOpen()).toBe(false);
  });

  it('surfaces a save error when create fails', () => {
    service.createStudent.and.returnValue(
      throwError(() => new Error('create failed'))
    );
    state.openCreateDrawer();
    state.updateStudentFormField('name', valueElement('Valid Name'));
    state.updateStudentFormField('department', valueElement('Valid Department'));
    state.updateStudentFormField('enrolmentDate', valueElement(isoDateYearsAgo(6)));
    state.updateStudentFormField('status', valueElement('currentStudent'));

    state.submitDrawer();

    expect(state.drawerErrorText()).toBe(
      'Unable to save the student right now.'
    );
    expect(state.drawerSaving()).toBe(false);
    expect(state.isDrawerOpen()).toBe(true);
  });

  it('deletes the selected student and clears progress state', () => {
    state.openDeleteDrawer(student.id);

    state.submitDrawer();

    expect(service.deleteStudent).toHaveBeenCalledWith(student.id);
    expect(state.deleteInProgressStudentId()).toBeNull();
    expect(state.isDrawerOpen()).toBe(false);
  });

  it('surfaces a delete error when delete fails', () => {
    service.deleteStudent.and.returnValue(
      throwError(() => new Error('delete failed'))
    );
    state.openDeleteDrawer(student.id);

    state.submitDrawer();

    expect(state.drawerErrorText()).toBe(
      'Unable to delete the student right now.'
    );
    expect(state.drawerSaving()).toBe(false);
    expect(state.isDrawerOpen()).toBe(true);
  });

  it('returns user-friendly field errors for long interests', () => {
    state.openCreateDrawer();
    state.updateStudentFormField('interestsText', valueElement('x'.repeat(201)));

    expect(state.fieldError('interestsText')).toBe(
      'Interests must stay under 200 characters.'
    );
  });
});
