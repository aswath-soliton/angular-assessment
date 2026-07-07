import { Component } from '@angular/core';
import { StudentsTableComponent } from './components/students-table/students-table.component';

@Component({
  selector: 'app-root',
  imports: [StudentsTableComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
