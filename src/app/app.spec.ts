import { TestBed } from '@angular/core/testing';
import { App } from './app';

class MockNimbleTableElement extends HTMLElement {
  setData(_data: readonly unknown[]): Promise<void> {
    return Promise.resolve();
  }
}

if (!customElements.get('nimble-table')) {
  customElements.define('nimble-table', MockNimbleTableElement);
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the students table shell', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-students-table')).not.toBeNull();
  });
});
