import {
  Component,
  DestroyRef,
  computed,
  forwardRef,
  inject,
  input,
  output,
  resource,
  signal,
} from '@angular/core';
import { CompanyContextService } from '../../core/data/company-context';
import {
  MasterData,
  Master,
  MasterRow,
  ListFilter,
  names,
  initialFilter,
  pageSize,
  userError,
} from '../../core/data/master-data';
import { fields, labels, columns } from './fields';
import { RecordEditor } from './record-editor';

@Component({
  selector: 'app-directory',
  imports: [RecordEditor, forwardRef(() => Directory)],
  templateUrl: './directory.html',
})
export class Directory {
  readonly table = input.required<Master>();
  readonly company = input<string | null>(null);
  readonly editable = input(true);
  readonly addOnOpen = input(false);
  readonly addOpened = output<void>();
  private readonly api = inject(MasterData);
  protected readonly context = inject(CompanyContextService);
  private readonly destroy = inject(DestroyRef);
  private request = 0;
  readonly name = computed(() => labels[this.table()]);
  readonly columns = computed(() => columns[this.table()]);
  readonly sections = computed(() => fields[this.table()]);
  readonly filters = signal<ListFilter>({ ...initialFilter });
  readonly message = signal('');
  readonly error = signal('');
  readonly busy = signal(false);
  readonly selected = signal<MasterRow | null>(null);
  readonly editor = signal<{ row: MasterRow | null } | null>(null);
  readonly pageSize = pageSize;
  readonly listing = resource({
    params: () => ({ table: this.table(), id: this.company(), filter: this.filters() }),
    loader: ({ params, abortSignal }) =>
      this.api.list(params.table, params.id, params.filter, abortSignal),
  });
  readonly choices = resource({
    params: () => (this.table() === 'employees' ? (this.company() ?? undefined) : undefined),
    loader: async ({ params, abortSignal }) => {
      const [categories, principals] = await Promise.all([
        this.api.choices(params, 'employee_categories', abortSignal),
        this.api.choices(params, 'principal_employers', abortSignal),
      ]);
      return { categories, principals };
    },
  });
  readonly categories = computed(() =>
    this.choices.hasValue() ? this.choices.value().categories : [],
  );
  readonly principals = computed(() =>
    this.choices.hasValue() ? this.choices.value().principals : [],
  );
  readonly canEdit = computed(
    () => this.editable() && (this.table() !== 'employees' || this.choices.hasValue()),
  );
  ngOnInit() {
    if (this.addOnOpen() && this.editable()) {
      this.editor.set({ row: null });
      queueMicrotask(() => { if (!this.destroy.destroyed) this.addOpened.emit(); });
    }
  }

  filter(key: keyof ListFilter, value: string | boolean | number) {
    this.filters.update((f) => ({ ...f, page: 0, [key]: value }));
    this.message.set('');
  }
  value(row: MasterRow, key: string): string {
    if (key === 'employees')
      return String(
        this.context.companies().find((c) => c.id === row.id)?.employees[0]?.count ?? '—',
      );
    if (key === 'location') return [row['city'], row['state']].filter(Boolean).join(', ');
    if (key === 'employee_category_id')
      return String(this.categories().find((c) => c.id === row[key])?.['category_name'] ?? '—');
    if (key === 'principal_employer_id')
      return String(this.principals().find((c) => c.id === row[key])?.['employer_name'] ?? '—');
    const v = row[key];
    return typeof v === 'boolean' ? (v ? 'Yes' : 'No') : (v ?? '—');
  }
  title(row: MasterRow) {
    return row[names[this.table()]];
  }
  async open(row: MasterRow, edit = false) {
    const ticket = ++this.request,
      scope = this.context.key();
    this.busy.set(true);
    this.error.set('');
    try {
      const full = await this.api.detail(this.table(), row.id, this.company());
      if (this.destroy.destroyed || scope !== this.context.key() || ticket !== this.request) return;
      if (edit) this.editor.set({ row: full });
      else this.selected.set(full);
    } catch (e) {
      if (!this.destroy.destroyed) this.error.set(userError(e));
    } finally {
      if (ticket === this.request) this.busy.set(false);
    }
  }
  async changed() {
    this.editor.set(null);
    this.selected.set(null);
    this.message.set('Changes saved.');
    this.listing.reload();
    if (this.table() === 'companies' || this.table() === 'employees') await this.context.refresh();
  }
  async toggle(row: MasterRow) {
    if (
      this.busy() ||
      !window.confirm(
        (row.is_active ? 'Deactivate ' : 'Reactivate ') + this.name() + ' ' + this.title(row) + '?',
      )
    )
      return;
    const scope = this.context.key();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api.save(this.table(), this.company(), row.id, { is_active: !row.is_active });
      if (!this.destroy.destroyed && this.context.key() === scope) await this.changed();
    } catch (e) {
      if (!this.destroy.destroyed) this.error.set(userError(e));
    } finally {
      this.busy.set(false);
    }
  }
}
