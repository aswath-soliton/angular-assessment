import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { StudentsInterestsHttpClient } from './students-interests-http-client';

describe('StudentsInterestsHttpClient', () => {
  let service: StudentsInterestsHttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StudentsInterestsHttpClient,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(StudentsInterestsHttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('queries a student interest list', () => {
    service.queryStudentInterests('ST 10/01').subscribe();

    const request = httpTestingController.expectOne(
      '/api/students/ST%2010%2F01/interests'
    );
    expect(request.request.method).toBe('GET');

    request.flush(['Robotics']);
  });

  it('updates a student interest list', () => {
    service
      .updateStudentInterests('ST 10/01', ['Robotics', 'Music'])
      .subscribe();

    const request = httpTestingController.expectOne(
      '/api/students/ST%2010%2F01/interests'
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      interests: ['Robotics', 'Music']
    });

    request.flush({ studentId: 'ST 10/01', interests: ['Robotics', 'Music'] });
  });

  it('deletes a student interest list', () => {
    service.deleteStudentInterests('ST 10/01').subscribe();

    const request = httpTestingController.expectOne(
      '/api/students/ST%2010%2F01/interests'
    );
    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });
});
