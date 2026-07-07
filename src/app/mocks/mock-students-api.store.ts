import { Injectable } from '@angular/core';
import {
  StudentFilters,
  StudentInterestRecord,
  StudentRecord
} from '../models/student.models';
import {
  STUDENT_DATA_MOCK,
  STUDENT_INTERESTS_MOCK
} from './student-data.mock';

@Injectable({
  providedIn: 'root'
})
export class MockStudentsApiStore {
  private students: StudentRecord[] = structuredClone(STUDENT_DATA_MOCK);
  private interests: StudentInterestRecord[] = structuredClone(STUDENT_INTERESTS_MOCK);

  getStudents(filters: StudentFilters): StudentRecord[] {
    return structuredClone(
      this.students.filter((student) => this.matchesFilters(student, filters))
    );
  }

  getInterests(studentId: string): string[] {
    const interestRecord = this.interests.find(
      (record) => record.studentId === studentId
    );

    return structuredClone(interestRecord?.interests ?? []);
  }

  deleteStudent(studentId: string): void {
    this.students = this.students.filter((student) => student.id !== studentId);
  }

  deleteInterests(studentId: string): void {
    this.interests = this.interests.filter(
      (interest) => interest.studentId !== studentId
    );
  }

  private matchesFilters(student: StudentRecord, filters: StudentFilters): boolean {
    const nameMatches = this.matchesTextFilter(
      student.name,
      filters.studentNameValue,
      filters.studentNameOperator
    );
    const departmentMatches = this.matchesTextFilter(
      student.department,
      filters.departmentValue,
      filters.departmentOperator
    );
    const enrolmentMatches = this.matchesDateFilter(
      student.enrolmentDate,
      filters.enrolmentDateValue,
      filters.enrolmentDateOperator
    );

    return nameMatches && departmentMatches && enrolmentMatches;
  }

  private matchesTextFilter(
    sourceValue: string,
    filterValue: string,
    operator: StudentFilters['studentNameOperator']
  ): boolean {
    if (!filterValue.trim()) {
      return true;
    }

    const normalizedSource = sourceValue.trim().toLowerCase();
    const normalizedFilter = filterValue.trim().toLowerCase();

    return operator === 'equals'
      ? normalizedSource.includes(normalizedFilter)
      : !normalizedSource.includes(normalizedFilter);
  }

  private matchesDateFilter(
    sourceValue: string,
    filterValue: string,
    operator: StudentFilters['enrolmentDateOperator']
  ): boolean {
    if (!filterValue) {
      return true;
    }

    const sourceDate = this.parseDate(sourceValue);
    const comparisonDate = this.parseDate(filterValue);

    return operator === 'before'
      ? sourceDate < comparisonDate
      : sourceDate > comparisonDate;
  }

  private parseDate(value: string): number {
    return new Date(`${value}T00:00:00`).getTime();
  }
}
