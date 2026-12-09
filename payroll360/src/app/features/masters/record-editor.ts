import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { DraftProtection, CompanyContextService } from '../../core/data/company-context';
import { MasterData, Master, MasterRow, Values, userError } from '../../core/data/master-data';
import { fields, labels, Field } from './fields';

@Component({
  selector: 'app-record-editor',
  imports: [ReactiveFormsModule],
  templateUrl: './record-editor.html',
})
export class RecordEditor implements AfterViewInit {
  readonly table = input.required<Master>();
  readonly company = input<string | null>(null);
  readonly row = input<MasterRow | null>(null);
  readonly categories = input<MasterRow[]>([]);
  readonly principals = input<MasterRow[]>([]);
  readonly saved = output<void>();
  readonly closed = output<void>();
  private readonly api = inject(MasterData);
  private readonly drafts = inject(DraftProtection);
  private readonly context = inject(CompanyContextService);
  private readonly destroy = inject(DestroyRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly sections = computed(() => fields[this.table()]);
  readonly label = computed(() => labels[this.table()]);
  readonly form = new FormRecord<FormControl<string | boolean>>({});
  readonly busy = signal(false);
  readonly error = signal('');

  ngOnInit() {
    for (const group of this.sections())
      for (const f of group.fields) {
        const validators = f.required ? [Validators.required, Validators.pattern(/.*\S.*/s)] : [];
        if (f.type === 'email') validators.push(Validators.email);
        if (f.key === 'pin_code') validators.push(Validators.pattern(/^\d{6}$/));
        const value = this.row()?.[f.key] ?? (f.type === 'checkbox' ? f.key === 'is_active' : '');
        this.form.addControl(f.key, new FormControl(value, { nonNullable: true, validators }));
      }
    if (this.table() === 'employees')
      this.form.addValidators((control) => {
        const start = control.get('date_of_joining')?.value,
          end = control.get('date_of_leaving')?.value;
        return start && end && end < start ? { dateOrder: true } : null;
      });
    this.destroy.onDestroy(this.drafts.register(() => this.allowDiscard()));
  }
  ngAfterViewInit() {
    this.dialog().nativeElement.showModal();
  }
  options(f: Field) {
    if (f.options) return f.options.map((v) => ({ id: v, name: v }));
    const category = f.key === 'employee_category_id';
    return (category ? this.categories() : this.principals())
      .filter((r) => r.is_active || this.row()?.[f.key] === r.id)
      .map((r) => ({
        id: r.id,
        name:
          String(r[category ? 'category_name' : 'employer_name']) +
          (r.is_active ? '' : ' (inactive)'),
      }));
  }
  @HostListener('window:beforeunload', ['$event'])
  onUnload(event: BeforeUnloadEvent) {
    if (this.form.dirty || this.busy()) event.preventDefault();
  }
  allowDiscard() {
    return !this.busy() && (!this.form.dirty || window.confirm('Discard your unsaved changes?'));
  }
  cancel() {
    if (this.allowDiscard()) this.closed.emit();
  }
  async save() {
    if (this.busy()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const values: Values = {};
    for (const [key, value] of Object.entries(this.form.getRawValue()))
      values[key] = typeof value === 'string' ? value.trim() || null : value;
    const scope = this.context.key();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api.save(
        this.table(),
        this.company(),
        this.row()?.id ?? null,
        values,
        this.row()?.['updated_at'] as string | undefined,
      );
      if (!this.destroy.destroyed && scope === this.context.key()) {
        this.form.markAsPristine();
        this.saved.emit();
      }
    } catch (e) {
      if (!this.destroy.destroyed) this.error.set(userError(e));
    } finally {
      if (!this.destroy.destroyed) this.busy.set(false);
    }
  }
}
