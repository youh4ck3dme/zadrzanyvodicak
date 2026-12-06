import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CalculatorPage } from './calculator';

describe('CalculatorPage.resetToDefault (P0-3)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculatorPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('reset vynuluje imposedBanMonths na 0 a § 71 evidence na bezpečné defaulty', () => {
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    // najprv „zašpin" formulár
    page.calcForm.patchValue({ imposedBanMonths: 24, blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' });
    page.onFormChange();
    expect(page.currentInput().imposedBanMonths).toBe(24);
    // skutočný reset komponenty
    page.resetToDefault();
    const input = page.currentInput();
    expect(input.imposedBanMonths).toBe(0);
    expect(input.blockFineRegimeApplicable).toBe(false);
    expect(input.unpaidOnSpot).toBe(false);
    expect(input.relevantEventDate ?? '').toBe('');
    expect(page.liveResult().estimatedBanMonths).toBe(0);
    expect(page.liveResult().decisionDeadlineDate).toBeNull();
    expect(page.liveResult().halfBanDate).toBeNull();
  });
});
