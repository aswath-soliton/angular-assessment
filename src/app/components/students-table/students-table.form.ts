import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { StudentRow } from '../../models/student.models';
import {
  StudentDrawerForm,
  StudentFormField,
  StudentFormValue
} from './students-table.types';

const ENROLMENT_CUTOFF_YEARS = 6;

export function createStudentDrawerForm(): StudentDrawerForm {
  return new FormGroup({
    id: new FormControl('', { nonNullable: true }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    department: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    enrolmentDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    status: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    interestsText: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(200)]
    })
  });
}

export function createEnrolmentCutoffValidator(
  minimumYears: number = ENROLMENT_CUTOFF_YEARS,
  now: Date = new Date()
): ValidatorFn {
  const earliestAllowedDate = getEarliestAllowedEnrolmentDate(minimumYears, now);

  return (control: AbstractControl<string>): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    return value < earliestAllowedDate
      ? {
          enrolmentCutoff: {
            earliestAllowedDate,
            minimumYears
          }
        }
      : null;
  };
}

export function getEarliestAllowedEnrolmentDate(
  minimumYears: number = ENROLMENT_CUTOFF_YEARS,
  now: Date = new Date()
): string {
  return toIsoDate(subtractYears(now, minimumYears));
}

export function emptyStudentFormValue(): StudentFormValue {
  return {
    id: '',
    name: '',
    department: '',
    enrolmentDate: '',
    status: '',
    interestsText: ''
  };
}

export function toStudentForm(student: StudentRow): StudentFormValue {
  return {
    id: student.id,
    name: student.name,
    department: student.department,
    enrolmentDate: student.enrolmentDate,
    status: student.status,
    interestsText: student.interests.join(', ')
  };
}

export function parseInterests(interestsText: string): string[] {
  return interestsText
    .split(',')
    .map((interest) => interest.trim())
    .filter(Boolean);
}

export function getFieldError(
  form: StudentDrawerForm,
  field: StudentFormField
): string | null {
  const control = form.controls[field];

  if (!control.touched && !control.dirty) {
    return null;
  }

  if (control.hasError('required')) {
    if (field === 'enrolmentDate') {
      return 'Enrolment date is required.';
    }

    if (field === 'status') {
      return 'Status is required.';
    }

    return `${toFieldLabel(field)} is required.`;
  }

  if (control.hasError('minlength')) {
    return `${toFieldLabel(field)} must be at least 2 characters.`;
  }

  if (control.hasError('maxlength')) {
    return 'Interests must stay under 200 characters.';
  }

  if (control.hasError('enrolmentCutoff')) {
    return 'Enrolment date must be on or after the date from 6 years ago.';
  }

  return null;
}

function subtractYears(date: Date, years: number): Date {
  const nextDate = new Date(date);
  nextDate.setFullYear(nextDate.getFullYear() - years);
  return nextDate;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function toFieldLabel(field: StudentFormField): string {
  switch (field) {
    case 'name':
      return 'Student name';
    case 'department':
      return 'Department';
    case 'enrolmentDate':
      return 'Enrolment date';
    case 'status':
      return 'Status';
    case 'interestsText':
      return 'Interests';
  }
}
