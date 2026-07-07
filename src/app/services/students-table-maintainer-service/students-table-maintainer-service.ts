import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  forkJoin,
  map,
  merge,
  of,
  shareReplay,
  switchMap,
  tap,
  timer
} from 'rxjs';
import {
  DEFAULT_REFRESH_INTERVAL_MS,
  STATUS_LABELS
} from '../../constants/student-table.constants';
import {
  StudentDetailsRecord,
  StudentFilters,
  StudentRecord,
  StudentRow,
  StudentsTableViewState
} from '../../models/student.models';
import { StudentSummary } from '../../models/student-summary.models';
import { StudentsHttpClient } from '../students-http-client/students-http-client';
import { StudentsInterestsHttpClient } from '../students-interests-http-client/students-interests-http-client';

const INITIAL_FILTERS: StudentFilters = {
  studentNameOperator: 'equals',
  studentNameValue: '',
  departmentOperator: 'equals',
  departmentValue: '',
  enrolmentDateOperator: 'before',
  enrolmentDateValue: ''
};

const FILTER_DEBOUNCE_MS = 300;

@Injectable({
  providedIn: 'root'
})
export class StudentsTableMaintainerService {
  constructor(
    private readonly studentsHttpClient: StudentsHttpClient,
    private readonly studentsInterestsHttpClient: StudentsInterestsHttpClient
  ) {}

  private readonly filtersSubject = new BehaviorSubject<StudentFilters>(INITIAL_FILTERS);
  private readonly refreshIntervalSubject = new BehaviorSubject<number>(
    DEFAULT_REFRESH_INTERVAL_MS
  );
  private readonly manualRefreshSubject = new Subject<void>();

  readonly filters$ = this.filtersSubject.asObservable().pipe(
    debounceTime(FILTER_DEBOUNCE_MS),
    distinctUntilChanged(areFiltersEqual)
  );
  readonly refreshInterval$ = this.refreshIntervalSubject.asObservable();

  readonly studentDetails$: Observable<StudentRow[]> = combineLatest([
    this.filters$,
    this.refreshInterval$
  ]).pipe(
    switchMap(([filters, refreshInterval]) =>
      merge(
        of(null),
        this.manualRefreshSubject,
        timer(refreshInterval, refreshInterval)
      ).pipe(
        switchMap(() => this.loadStudentDetails(filters))
      )
    ),
    tap(() => {
      this.lastUpdatedSubject.next(new Date());
      this.errorMessageSubject.next(null);
    }),
    catchError(() => {
      this.errorMessageSubject.next('Unable to load students right now.');
      return of([]);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  private readonly loadingSubject = new BehaviorSubject<boolean>(true);
  private readonly errorMessageSubject = new BehaviorSubject<string | null>(null);
  private readonly lastUpdatedSubject = new BehaviorSubject<Date | null>(null);

  readonly viewState$: Observable<StudentsTableViewState> = combineLatest([
    this.studentDetails$,
    this.loadingSubject,
    this.errorMessageSubject,
    this.lastUpdatedSubject
  ]).pipe(
    map(([students, loading, errorMessage, lastUpdated]) => ({
      students,
      loading,
      errorMessage,
      lastUpdated
    }))
  );

  readonly summary$: Observable<StudentSummary> = this.studentDetails$.pipe(
    map((students) => ({
      total: students.length,
      alumni: students.filter((student) => student.status === 'alumni').length,
      current: students.filter(
        (student) => student.status === 'currentStudent'
      ).length,
      upcoming: students.filter((student) => student.status === 'upcoming').length
    }))
  );

  updateFilters(filters: StudentFilters): void {
    this.filtersSubject.next(filters);
    this.loadingSubject.next(true);
  }

  updateRefreshInterval(intervalMs: number): void {
    this.refreshIntervalSubject.next(intervalMs);
    this.loadingSubject.next(true);
  }

  createStudent(
    student: StudentRecord,
    interests: string[]
  ): Observable<StudentRecord> {
    return this.studentsHttpClient.createStudent(student, interests).pipe(
      tap(() => {
        this.loadingSubject.next(true);
        this.manualRefreshSubject.next();
      })
    );
  }

  updateStudent(
    student: StudentRecord,
    interests: string[]
  ): Observable<[StudentRecord, { studentId: string; interests: string[] }]> {
    return forkJoin([
      this.studentsHttpClient.updateStudent(student),
      this.studentsInterestsHttpClient.updateStudentInterests(student.id!, interests)
    ]).pipe(
      tap(() => {
        this.loadingSubject.next(true);
        this.manualRefreshSubject.next();
      })
    );
  }

  deleteStudent(studentId: string): Observable<void> {
    return this.studentsInterestsHttpClient.deleteStudentInterests(studentId).pipe(
      switchMap(() => this.studentsHttpClient.deleteStudent(studentId)),
      tap(() => {
        this.loadingSubject.next(true);
        this.manualRefreshSubject.next();
      })
    );
  }

  getCurrentFilters(): StudentFilters {
    return this.filtersSubject.getValue();
  }

  getCurrentRefreshInterval(): number {
    return this.refreshIntervalSubject.getValue();
  }

  getStatusLabel(status: StudentRow['status']): string {
    return STATUS_LABELS[status];
  }

  private loadStudentDetails(filters: StudentFilters): Observable<StudentRow[]> {
    this.loadingSubject.next(true);

    return this.studentsHttpClient.queryStudents(filters).pipe(
      map((students) => students.map((student) => this.toStudentRow(student))),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => {
        this.loadingSubject.next(false);
        return this.handleLoadError(error);
      })
    );
  }

  private handleLoadError(_error: unknown): Observable<StudentRow[]> {
    this.errorMessageSubject.next('Unable to load students right now.');
    return of([]);
  }

  private toStudentRow(student: StudentDetailsRecord): StudentRow {
    return {
      ...student
    };
  }
}

function areFiltersEqual(previous: StudentFilters, current: StudentFilters): boolean {
  return (
    previous.studentNameOperator === current.studentNameOperator &&
    previous.studentNameValue === current.studentNameValue &&
    previous.departmentOperator === current.departmentOperator &&
    previous.departmentValue === current.departmentValue &&
    previous.enrolmentDateOperator === current.enrolmentDateOperator &&
    previous.enrolmentDateValue === current.enrolmentDateValue
  );
}



