import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  StudentDetailsRecord,
  StudentFilters,
  StudentRecord
} from '../../models/student.models';

const STUDENTS_API_URL = '/api/students';

@Injectable({
  providedIn: 'root'
})
export class StudentsHttpClient {
  constructor(private readonly httpClient: HttpClient) {}

  queryStudents(filters: StudentFilters): Observable<StudentDetailsRecord[]> {
    const params = new HttpParams({
      fromObject: {
        studentNameOperator: filters.studentNameOperator,
        studentNameValue: filters.studentNameValue,
        departmentOperator: filters.departmentOperator,
        departmentValue: filters.departmentValue,
        enrolmentDateOperator: filters.enrolmentDateOperator,
        enrolmentDateValue: filters.enrolmentDateValue
      }
    });

    return this.httpClient.get<StudentDetailsRecord[]>(STUDENTS_API_URL, { params });
  }

  createStudent(student: StudentRecord, interests: string[] = []): Observable<StudentRecord> {
    const { id: _id, ...studentPayload } = student;

    return this.httpClient.post<StudentRecord>(STUDENTS_API_URL, {
      ...studentPayload,
      interests
    });
  }

  updateStudent(student: StudentRecord): Observable<StudentRecord> {
    if (!student.id) {
      throw new Error('Student id is required for updates.');
    }

    return this.httpClient.put<StudentRecord>(
      `${STUDENTS_API_URL}/${encodeURIComponent(student.id)}`,
      student
    );
  }

  deleteStudent(studentId: string): Observable<void> {
    return this.httpClient.delete<void>(
      `${STUDENTS_API_URL}/${encodeURIComponent(studentId)}`
    );
  }
}
