import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const STUDENTS_API_URL = '/api/students';

@Injectable({
  providedIn: 'root'
})
export class StudentsInterestsHttpClient {
  constructor(private readonly httpClient: HttpClient) {}

  queryStudentInterests(studentId: string): Observable<string[]> {
    return this.httpClient.get<string[]>(
      `${STUDENTS_API_URL}/${encodeURIComponent(studentId)}/interests`
    );
  }

  updateStudentInterests(
    studentId: string,
    interests: string[]
  ): Observable<{ studentId: string; interests: string[] }> {
    return this.httpClient.put<{ studentId: string; interests: string[] }>(
      `${STUDENTS_API_URL}/${encodeURIComponent(studentId)}/interests`,
      { interests }
    );
  }

  deleteStudentInterests(studentId: string): Observable<void> {
    return this.httpClient.delete<void>(
      `${STUDENTS_API_URL}/${encodeURIComponent(studentId)}/interests`
    );
  }
}
