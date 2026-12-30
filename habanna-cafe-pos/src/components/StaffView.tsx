'use client';

import { ChevronDown, Pencil, Plus, Trash2, TriangleAlert, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { clock, dayKey, mondayOf, money, saturdayOf, shortDate } from '@/lib/format';
import {
  addAdvance,
  closeWeek,
  deleteAdvance,
  deleteEmployee,
  saveEmployee,
  sumAdvances,
  useDb,
  type Advance,
  type Employee,
} from '@/lib/store';
import { showToast } from '@/lib/toast';
import { useNow } from '@/lib/useNow';
import { Button, ConfirmModal, Empty, Field, IconButton, Modal, MoneyInput, PageHeader } from './ui';

export function StaffView() {
  const { employees, advances, closures } = useDb();
  const now = useNow();
  const [advanceFor, setAdvanceFor] = useState<string | null>(null);
  const [editing, setEditing] = useState<Employee | 'new' | null>(null);
  const [removing, setRemoving] = useState<Employee | null>(null);
  const [removingAdvance, setRemovingAdvance] = useState<Advance | null>(null);
  const [closing, setClosing] = useState(false);

  const monday = dayKey(mondayOf(now));
  const rows = employees.map((employee) => {
    const own = advances.filter((a) => a.employeeId === employee.id).sort((a, b) => a.date.localeCompare(b.date));
    return { employee, own, balance: employee.weeklySalary - sumAdvances(own) };
  });
  const totalToPay = rows.reduce((sum, r) => sum + Math.max(0, r.balance), 0);
  const fromLastWeek = advances.some((a) => a.date < monday);
  const closedThisWeek = closures.find((c) => dayKey(c.closedAt) >= monday);

  return (
    <>
      <PageHeader title="Personal y adelantos" hint={`Semana del ${shortDate(mondayOf(now))} al ${shortDate(saturdayOf(now))}`}>
        <Button onClick={() => setEditing('new')}>
          <UserPlus aria-hidden className="size-5" />
          Agregar empleado
        </Button>
        <Button variant="gold" disabled={employees.length === 0} onClick={() => setAdvanceFor(employees[0].id)}>
          <Plus aria-hidden className="size-5" />
          Registrar Adelanto
        </Button>
      </PageHeader>

      {fromLastWeek && (
        <p className="flex items-start gap-3 rounded-xl bg-wait px-4 py-3 text-ink">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          Hay adelantos de una semana anterior sin liquidar. Cerrá esa semana antes de cargar nuevos.
        </p>
      )}

      {employees.length === 0 && <Empty>No hay empleados cargados. Agregá el primero.</Empty>}

      <ul className="grid items-start gap-4 lg:grid-cols-2">
        {rows.map(({ employee, own, balance }) => (
          <li key={employee.id} className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center">
              <h2 className="flex-1 font-display text-xl font-bold text-white">{employee.name}</h2>
              <IconButton label={`Editar a ${employee.name}`} onClick={() => setEditing(employee)}>
                <Pencil />
              </IconButton>
              <IconButton label={`Eliminar a ${employee.name}`} className="-mr-2" onClick={() => setRemoving(employee)}>
                <Trash2 />
              </IconButton>
            </div>

            <dl className="mt-2 space-y-1">
              <Row label="Sueldo semanal" value={money(employee.weeklySalary)} />
              <Row label="Adelantado" value={money(own.length > 0 ? -sumAdvances(own) : 0)} />
            </dl>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-3">
              <span className="font-semibold text-white">{balance < 0 ? 'Adelantado de más' : 'A pagar el sábado'}</span>
              <span className={`font-display text-3xl font-bold tabular-nums ${balance < 0 ? 'text-stop' : 'text-gold'}`}>
                {money(Math.abs(balance))}
              </span>
            </div>

            {own.length > 0 && (
              <details className="group mt-3">
                <summary className="flex min-h-11 list-none items-center gap-2 text-slate-300 hover:text-white [&::-webkit-details-marker]:hidden">
                  <ChevronDown aria-hidden className="size-5 transition group-open:rotate-180" />
                  {own.length === 1 ? 'Ver 1 adelanto' : `Ver ${own.length} adelantos`}
                </summary>
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {own.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-1 pr-1 pl-3">
                      <span className="min-w-0 flex-1">
                        <span className="block text-white">{shortDate(a.date)}</span>
                        {a.note && <span className="block text-sm break-words text-slate-400">{a.note}</span>}
                      </span>
                      <span className="font-semibold text-white tabular-nums">{money(a.amount)}</span>
                      <IconButton label="Eliminar adelanto" onClick={() => setRemovingAdvance(a)}>
                        <Trash2 />
                      </IconButton>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <Button className="mt-3 w-full" onClick={() => setAdvanceFor(employee.id)}>
              <Plus aria-hidden className="size-5" />
              Adelanto para {employee.name.split(' ')[0]}
            </Button>
          </li>
        ))}
      </ul>

      {employees.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/40 bg-surface p-5">
          <p>
            <span className="block text-slate-300">Total a pagar el sábado</span>
            <span className="font-display text-3xl font-bold text-white tabular-nums">{money(totalToPay)}</span>
          </p>
          <Button variant="gold" className="min-h-14 w-full px-6 sm:w-auto" onClick={() => setClosing(true)}>
            Cerrar semana / Liquidar Sábado
          </Button>
        </div>
      )}

      <section>
        <h2 className="mb-2 font-display text-lg font-semibold text-gold">Semanas liquidadas</h2>
        {closures.length === 0 ? (
          <Empty>Cuando cierres la primera semana, el detalle queda guardado acá.</Empty>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {closures.map((c) => {
              const paid = c.lines.reduce((sum, l) => sum + Math.max(0, l.salary - sumAdvances(l.advances)), 0);
              return (
                <li key={c.id}>
                  <details className="group">
                    <summary className="flex min-h-14 list-none items-center gap-3 px-4 [&::-webkit-details-marker]:hidden">
                      <ChevronDown aria-hidden className="size-5 shrink-0 transition group-open:rotate-180" />
                      <span className="flex-1 text-white">
                        Cerrada {shortDate(c.closedAt)}, {clock(c.closedAt)}
                      </span>
                      <span className="font-display text-lg font-bold text-white tabular-nums">{money(paid)}</span>
                    </summary>
                    <ul className="space-y-2 px-4 pb-4 pl-12">
                      {c.lines.map((l) => (
                        <li key={l.employeeId} className="text-sm text-slate-400">
                          <span className="block text-base text-white">{l.name}</span>
                          Sueldo {money(l.salary)}, adelantos {money(sumAdvances(l.advances))}, saldo{' '}
                          <strong className="text-white">{money(l.salary - sumAdvances(l.advances))}</strong>
                          {l.advances.map((a) => (
                            <span key={a.id} className="block">
                              {shortDate(a.date)}: {money(a.amount)}
                              {a.note && ` (${a.note})`}
                            </span>
                          ))}
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {advanceFor && <AdvanceModal employeeId={advanceFor} onClose={() => setAdvanceFor(null)} />}
      {editing && <EmployeeModal employee={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {removing && (
        <ConfirmModal
          title={`Eliminar a ${removing.name}`}
          confirmLabel="Eliminar empleado"
          onClose={() => setRemoving(null)}
          onConfirm={() => deleteEmployee(removing.id)}
        >
          <p>También se borran sus adelantos de esta semana. Las semanas ya liquidadas no cambian.</p>
        </ConfirmModal>
      )}
      {removingAdvance && (
        <ConfirmModal
          title="Eliminar adelanto"
          confirmLabel="Eliminar adelanto"
          onClose={() => setRemovingAdvance(null)}
          onConfirm={() => deleteAdvance(removingAdvance.id)}
        >
          <p>
            {money(removingAdvance.amount)} del {shortDate(removingAdvance.date)}. Se vuelve a sumar al saldo del sábado.
          </p>
        </ConfirmModal>
      )}
      {closing && (
        <ConfirmModal
          title="Cerrar semana"
          confirmLabel="Liquidar semana"
          tone="gold"
          onClose={() => setClosing(false)}
          onConfirm={() => {
            closeWeek();
            showToast('Semana liquidada');
          }}
        >
          {closedThisWeek && (
            <p className="font-semibold text-wait">Ya cerraste una semana el {shortDate(closedThisWeek.closedAt)}. Esto agrega otra liquidación.</p>
          )}
          <dl className="space-y-1">
            {rows.map(({ employee, balance }) => (
              <Row key={employee.id} label={employee.name} value={money(balance)} />
            ))}
          </dl>
          <p>Se guarda en el historial y los adelantos vuelven a $0. No se puede deshacer.</p>
          {rows.some((r) => r.balance < 0) && (
            <p className="font-semibold text-wait">Lo adelantado de más no pasa a la semana siguiente: anotalo como adelanto nuevo.</p>
          )}
        </ConfirmModal>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-semibold text-white tabular-nums">{value}</dd>
    </div>
  );
}

function AdvanceModal({ employeeId, onClose }: { employeeId: string; onClose: () => void }) {
  const { employees } = useDb();
  const today = dayKey();
  const [employee, setEmployee] = useState(employeeId);
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const dateError = !date ? 'Elegí la fecha.' : date > today ? 'La fecha no puede ser futura.' : undefined;

  const submit = () => {
    setShowErrors(true);
    if (!amount || dateError) return;
    addAdvance({ employeeId: employee, amount, date, note: note.trim() });
    showToast(`Adelanto de ${money(amount)} registrado`);
    onClose();
  };

  return (
    <Modal
      title="Registrar adelanto"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gold" type="submit">
            Guardar adelanto
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Empleado">
          <select className="field" value={employee} onChange={(e) => setEmployee(e.target.value)}>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Monto" error={showErrors && !amount ? 'Poné el monto.' : undefined}>
          <MoneyInput data-autofocus value={amount} onChange={setAmount} />
        </Field>
        <Field label="Fecha" error={showErrors ? dateError : undefined}>
          <input type="date" className="field" max={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Nota (opcional)">
          <input className="field" autoComplete="off" placeholder="Para el cole" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function EmployeeModal({ employee, onClose }: { employee: Employee | null; onClose: () => void }) {
  const [name, setName] = useState(employee?.name ?? '');
  const [salary, setSalary] = useState<number | null>(employee?.weeklySalary ?? null);
  const [showErrors, setShowErrors] = useState(false);

  const submit = () => {
    setShowErrors(true);
    if (!name.trim() || !salary) return;
    saveEmployee({ name: name.trim(), weeklySalary: salary }, employee?.id);
    showToast(`${name.trim()} guardado`);
    onClose();
  };

  return (
    <Modal
      title={employee ? 'Editar empleado' : 'Nuevo empleado'}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gold" type="submit">
            Guardar empleado
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nombre" error={showErrors && !name.trim() ? 'Escribí el nombre.' : undefined}>
          <input data-autofocus className="field" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Sueldo semanal" error={showErrors && !salary ? 'Poné el sueldo.' : undefined}>
          <MoneyInput value={salary} onChange={setSalary} />
        </Field>
      </div>
    </Modal>
  );
}
