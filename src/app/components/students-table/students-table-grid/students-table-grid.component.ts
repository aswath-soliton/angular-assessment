import {
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewChild,
  effect,
  inject,
  input,
  output
} from '@angular/core';
import {
  NimbleTableElement,
  StudentsTableRecord,
  StudentsTableSelectionChange
} from '../students-table.types';

@Component({
  selector: 'app-students-table-grid',
  templateUrl: './students-table-grid.component.html',
  styleUrl: './students-table-grid.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsTableGridComponent implements AfterViewInit {
  readonly rows = input.required<readonly StudentsTableRecord[]>();
  readonly loading = input(false);
  readonly filteredRowLabel = input.required<string>();
  readonly selectedRecordIds = input<readonly string[]>([]);

  readonly create = output<void>();
  readonly selectionChange = output<StudentsTableSelectionChange>();

  private readonly injector = inject(Injector);

  @ViewChild('studentsTable', { read: ElementRef })
  private studentsTableRef?: ElementRef<NimbleTableElement>;

  ngAfterViewInit(): void {
    effect(
      () => {
        const table = this.studentsTableRef?.nativeElement;

        if (!table) {
          return;
        }

        void table.setData(this.rows());
      },
      { injector: this.injector }
    );

    effect(
      () => {
        const table = this.studentsTableRef?.nativeElement;

        if (!table || typeof table.setSelectedRecordIds !== 'function') {
          return;
        }

        void table.setSelectedRecordIds(this.selectedRecordIds());
      },
      { injector: this.injector }
    );
  }
}

