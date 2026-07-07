import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  inject
} from '@angular/core';
import { StudentDrawerComponent } from './student-drawer/student-drawer.component';
import { StudentsTableFiltersComponent } from './students-table-filters/students-table-filters.component';
import { StudentsTableGridComponent } from './students-table-grid/students-table-grid.component';
import { StudentsTableHeaderComponent } from './students-table-header/students-table-header.component';
import { StudentsTableToolbarComponent } from './students-table-toolbar/students-table-toolbar.component';
import { StudentsTableState } from './students-table.state';

@Component({
  selector: 'app-students-table',
  imports: [
    StudentsTableHeaderComponent,
    StudentsTableFiltersComponent,
    StudentsTableToolbarComponent,
    StudentsTableGridComponent,
    StudentDrawerComponent
  ],
  templateUrl: './students-table.component.html',
  styleUrl: './students-table.component.scss',
  providers: [StudentsTableState],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsTableComponent {
  readonly state = inject(StudentsTableState);
}
