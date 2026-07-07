import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  input,
  output
} from '@angular/core';
import { StudentFilters } from '../../../models/student.models';
import {
  FilterValueChange,
  StudentsTextFilterField
} from '../students-table.types';

type RefreshIntervalOption = { label: string; value: number };

type NimbleValueLike = Element & { value?: string };

@Component({
  selector: 'app-students-table-filters',
  templateUrl: './students-table-filters.component.html',
  styleUrl: './students-table-filters.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsTableFiltersComponent {
  readonly draftFilters = input.required<StudentFilters>();
  readonly draftRefreshInterval = input.required<number>();
  readonly refreshIntervalOptions = input.required<readonly RefreshIntervalOption[]>();

  readonly reset = output<void>();
  readonly textFilterChange = output<FilterValueChange<StudentsTextFilterField>>();
  readonly dateFilterChange = output<FilterValueChange<'enrolmentDateValue'>>();
  readonly refreshIntervalChange = output<number>();

  readValue(element: Element): string {
    return (element as NimbleValueLike).value ?? '';
  }

  readNumberValue(element: Element): number {
    return Number(this.readValue(element) || 0);
  }
}
