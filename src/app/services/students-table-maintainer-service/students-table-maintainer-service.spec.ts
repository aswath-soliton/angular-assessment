import { fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { StudentDetailsRecord, StudentFilters } from '../../models/student.models';
import { StudentsHttpClient } from '../students-http-client/students-http-client';
import { StudentsInterestsHttpClient } from '../students-interests-http-client/students-interests-http-client';
import { StudentsTableMaintainerService } from './students-table-maintainer-service';

describe('StudentsTableMaintainerService', () => {
  let service: StudentsTableMaintainerService;
  let studentsHttpClient: {
    queryStudents: jasmine.Spy;
    createStudent: jasmine.Spy;
    updateStudent: jasmine.Spy;
    deleteStudent: jasmine.Spy;
  };
  let studentsInterestsHttpClient: {
    queryStudentInterests: jasmine.Spy;
    updateStudentInterests: jasmine.Spy;
    deleteStudentInterests: jasmine.Spy;
  };

  const baseFilters: StudentFilters = {
    studentNameOperator: 'equals',
    studentNameValue: '',
    departmentOperator: 'equals',
    departmentValue: '',
    enrolmentDateOperator: 'before',
    enrolmentDateValue: ''
  };

  beforeEach(() => {
    studentsHttpClient = {
      queryStudents: jasmine.createSpy('queryStudents'),
      createStudent: jasmine.createSpy('createStudent'),
      updateStudent: jasmine.createSpy('updateStudent'),
      deleteStudent: jasmine.createSpy('deleteStudent')
    };
    studentsInterestsHttpClient = {
      queryStudentInterests: jasmine.createSpy('queryStudentInterests'),
      updateStudentInterests: jasmine.createSpy('updateStudentInterests'),
      deleteStudentInterests: jasmine.createSpy('deleteStudentInterests')
    };

    service = new StudentsTableMaintainerService(
      studentsHttpClient as unknown as StudentsHttpClient,
      studentsInterestsHttpClient as unknown as StudentsInterestsHttpClient
    );
  });

  it('loads student rows and derives the status summary', fakeAsync(() => {
    const students: StudentDetailsRecord[] = [
      {
        id: '1',
        name: 'Alumni Student',
        department: 'Physics',
        enrolmentDate: '2018-01-01',
        status: 'alumni',
        interests: ['Astronomy']
      },
      {
        id: '2',
        name: 'Current Student',
        department: 'Design',
        enrolmentDate: '2024-01-01',
        status: 'currentStudent',
        interests: ['Drawing']
      },
      {
        id: '3',
        name: 'Upcoming Student',
        department: 'Math',
        enrolmentDate: '2099-01-01',
        status: 'upcoming',
        interests: ['Logic']
      }
    ];
    const latestRows: unknown[] = [];
    const latestSummary: unknown[] = [];

    studentsHttpClient.queryStudents.and.returnValue(of(students));

    service.studentDetails$.subscribe((value) => latestRows.push(value));
    service.summary$.subscribe((value) => latestSummary.push(value));

    tick(300);

    expect(studentsHttpClient.queryStudents).toHaveBeenCalledTimes(1);
    expect(studentsHttpClient.queryStudents).toHaveBeenCalledWith(baseFilters);
    expect(latestRows.at(-1)).toEqual([
      jasmine.objectContaining({ id: '1', status: 'alumni' }),
      jasmine.objectContaining({ id: '2', status: 'currentStudent' }),
      jasmine.objectContaining({ id: '3', status: 'upcoming' })
    ]);
    expect(latestSummary.at(-1)).toEqual({
      total: 3,
      alumni: 1,
      current: 1,
      upcoming: 1
    });
  }));

  it('updates view state with an error when loading fails', fakeAsync(() => {
    const states: Array<{
      students: unknown[];
      loading: boolean;
      errorMessage: string | null;
      lastUpdated: Date | null;
    }> = [];

    studentsHttpClient.queryStudents.and.returnValue(
      throwError(() => new Error('load failed'))
    );

    service.viewState$.subscribe((value) => states.push(value));

    tick(300);

    expect(states.at(-1)).toEqual(
      jasmine.objectContaining({
        students: [],
        loading: false,
        errorMessage: null
      })
    );
    expect(states.at(-1)?.lastUpdated).toBeInstanceOf(Date);
  }));

  it('refreshes after a student is created', fakeAsync(() => {
    studentsHttpClient.queryStudents.and.returnValue(of([]));
    studentsHttpClient.createStudent.and.returnValue(
      of({
        id: '4',
        name: 'Created Student',
        department: 'ECE',
        enrolmentDate: '2024-08-01',
        status: 'currentStudent'
      })
    );

    service.studentDetails$.subscribe();
    tick(300);
    expect(studentsHttpClient.queryStudents).toHaveBeenCalledTimes(1);

    service
      .createStudent(
        {
          name: 'Created Student',
          department: 'ECE',
          enrolmentDate: '2024-08-01',
          status: 'currentStudent'
        },
        ['Circuits']
      )
      .subscribe();
    tick(0);

    expect(studentsHttpClient.createStudent).toHaveBeenCalledWith(
      {
        name: 'Created Student',
        department: 'ECE',
        enrolmentDate: '2024-08-01',
        status: 'currentStudent'
      },
      ['Circuits']
    );
    expect(studentsHttpClient.queryStudents).toHaveBeenCalledTimes(2);
  }));

  it('updates a student and their interests together', fakeAsync(() => {
    studentsHttpClient.updateStudent.and.returnValue(
      of({
        id: '1',
        name: 'Updated Student',
        department: 'Physics',
        enrolmentDate: '2023-02-02',
        status: 'alumni'
      })
    );
    studentsInterestsHttpClient.updateStudentInterests.and.returnValue(
      of({ studentId: '1', interests: ['Music'] })
    );

    let response:
      | [unknown, { studentId: string; interests: string[] }]
      | undefined;

    service
      .updateStudent(
        {
          id: '1',
          name: 'Updated Student',
          department: 'Physics',
          enrolmentDate: '2023-02-02',
          status: 'alumni'
        },
        ['Music']
      )
      .subscribe((value) => (response = value));
    tick(0);

    expect(studentsHttpClient.updateStudent).toHaveBeenCalled();
    expect(
      studentsInterestsHttpClient.updateStudentInterests
    ).toHaveBeenCalledWith('1', ['Music']);
    expect(response).toEqual([
      jasmine.objectContaining({ id: '1' }),
      { studentId: '1', interests: ['Music'] }
    ]);
  }));

  it('deletes interests before deleting the student', fakeAsync(() => {
    studentsInterestsHttpClient.deleteStudentInterests.and.returnValue(of(void 0));
    studentsHttpClient.deleteStudent.and.returnValue(of(void 0));

    service.deleteStudent('1').subscribe();
    tick(0);

    expect(
      studentsInterestsHttpClient.deleteStudentInterests
    ).toHaveBeenCalledTimes(1);
    expect(
      studentsInterestsHttpClient.deleteStudentInterests
    ).toHaveBeenCalledWith('1');
    expect(studentsHttpClient.deleteStudent).toHaveBeenCalledTimes(1);
    expect(studentsHttpClient.deleteStudent).toHaveBeenCalledWith('1');
  }));

  it('stores the latest filters and refresh interval', () => {
    const nextFilters: StudentFilters = {
      ...baseFilters,
      departmentValue: 'Computer Science'
    };

    service.updateFilters(nextFilters);
    service.updateRefreshInterval(10000);

    expect(service.getCurrentFilters()).toEqual(nextFilters);
    expect(service.getCurrentRefreshInterval()).toBe(10000);
    expect(service.getStatusLabel('recentPassOut')).toBe('Recent Pass out');
  });
});
