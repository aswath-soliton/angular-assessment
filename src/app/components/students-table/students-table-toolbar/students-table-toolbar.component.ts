import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  input,
  output
} from '@angular/core';

@Component({
  selector: 'app-students-table-toolbar',
  templateUrl: './students-table-toolbar.component.html',
  styleUrl: './students-table-toolbar.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsTableToolbarComponent {
  readonly selectedCount = input.required<number>();
  readonly selectedCountLabel = input.required<string>();
  readonly selectedNamesLabel = input.required<string>();
  readonly canViewSelected = input(false);
  readonly canEditSelected = input(false);
  readonly canDeleteSelected = input(false);

  readonly view = output<void>();
  readonly edit = output<void>();
  readonly delete = output<void>();
  readonly clear = output<void>();
}
