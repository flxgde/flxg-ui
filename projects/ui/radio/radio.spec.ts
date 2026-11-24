import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FxRadio } from './radio';
import { FxRadioGroup } from './radio-group';

interface Option {
  id: number;
}

describe('FxRadioGroup', () => {
  it('selects object values via compareWith and shares one native name', async () => {
    @Component({
      imports: [FxRadioGroup, FxRadio, ReactiveFormsModule],
      template: `
        <fx-radio-group [formControl]="ctrl" [compareWith]="byId">
          @for (o of options; track o.id) {
            <fx-radio [value]="o">{{ o.id }}</fx-radio>
          }
        </fx-radio-group>
      `,
    })
    class Host {
      options: Option[] = [{ id: 1 }, { id: 2 }];
      ctrl = new FormControl<Option | null>({ id: 2 }); // different reference on purpose
      byId = (a: Option | null, b: Option | null) => a?.id === b?.id;
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [first, second] = fixture.nativeElement.querySelectorAll(
      'input',
    ) as NodeListOf<HTMLInputElement>;
    expect(second.checked).toBe(true);
    expect(first.name).toBe(second.name);

    first.click();
    expect(fixture.componentInstance.ctrl.value).toBe(fixture.componentInstance.options[0]);
  });
});
