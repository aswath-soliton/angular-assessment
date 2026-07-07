import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { StudentFilters } from '../../models/student.models';
import { StudentsHttpClient } from './students-http-client';

describe('StudentsHttpClient', () => {
  let service: StudentsHttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StudentsHttpClient, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(StudentsHttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('queries students with the active filters as params', () => {
    const filters: StudentFilters = {
      studentNameOperator: 'equals',
      studentNameValue: 'Aanya',
      departmentOperator: 'notEquals',
      departmentValue: 'Physics',
      enrolmentDateOperator: 'after',
      enrolmentDateValue: '2022-01-01'
    };

    service.queryStudents(filters).subscribe();

    const request = httpTestingController.expectOne(
      (req) => req.method === 'GET' && req.url === '/api/students'
    );

    expect(request.request.params.get('studentNameOperator')).toBe('equals');
    expect(request.request.params.get('studentNameValue')).toBe('Aanya');
    expect(request.request.params.get('departmentOperator')).toBe('notEquals');
    expect(request.request.params.get('departmentValue')).toBe('Physics');
    expect(request.request.params.get('enrolmentDateOperator')).toBe('after');
    expect(request.request.params.get('enrolmentDateValue')).toBe('2022-01-01');

    request.flush([]);
  });

  it('creates a student with embedded interests', () => {
    service
      .createStudent(
        {
          name: 'New Student',
          department: 'Design',
          enrolmentDate: '2024-06-01',
          status: 'currentStudent'
        },
        ['Sketching', 'Photography']
      )
      .subscribe();

    const request = httpTestingController.expectOne('/api/students');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'New Student',
      department: 'Design',
      enrolmentDate: '2024-06-01',
      status: 'currentStudent',
      interests: ['Sketching', 'Photography']
    });

    request.flush({ id: 'ST-9999' });
  });

  it('updates a student using an encoded id in the url', () => {
    service
      .updateStudent({
        id: 'ST 10/01',
        name: 'Updated',
        department: 'Physics',
        enrolmentDate: '2021-05-01',
        status: 'currentStudent'
      })
      .subscribe();

    const request = httpTestingController.expectOne('/api/students/ST%2010%2F01');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.id).toBe('ST 10/01');

    request.flush({});
  });

  it('deletes a student using an encoded id in the url', () => {
    service.deleteStudent('ST 10/01').subscribe();

    const request = httpTestingController.expectOne('/api/students/ST%2010%2F01');
    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });
});
