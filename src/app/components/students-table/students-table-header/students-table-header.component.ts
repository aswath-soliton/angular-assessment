import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  input
} from '@angular/core';
import { StudentSummary } from '../../../models/student-summary.models';

@Component({
  selector: 'app-students-table-header',
  templateUrl: './students-table-header.component.html',
  styleUrl: './students-table-header.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsTableHeaderComponent {
  readonly summary = input.required<StudentSummary>();
  readonly loading = input(false);
  readonly pageTitle = input.required<string>();
  readonly currentRefreshLabel = input.required<string>();
  readonly lastUpdatedLabel = input.required<string>();
}
