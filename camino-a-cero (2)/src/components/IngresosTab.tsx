import React, { useState } from 'react';
import { Income, RecurringIncome } from '../types';
import { formatMXN } from '../utils/finance';
import { Plus, X, Calendar, Wallet, Award, TrendingUp } from 'lucide-react';

interface IngresosTabProps {
  recurring: RecurringIncome | null;
  onSaveRecurring: (rec: RecurringIncome) => void;
  incomes: Income[];
  onAddIncome: (income: Omit<Income, 'id'>) => void;
  onDeleteIncome: (id: string) => void;
}

export default function IngresosTab({ 
  recurring, 
  onSaveRecurring, 
  incomes, 
  onAddIncome, 
  onDeleteIncome 
}: IngresosTabProps) {
  // Recurring salary inputs
  const [fuenteRec, setFuenteRec] = useState(recurring?.fuente || 'Sueldo');
  const [montoRec, setMontoRec] = useState(recurring?.monto?.toString() || '4800');
  const [dia1Rec, setDia1Rec] = useState(recurring?.dia1?.toString() || '14');
  const [dia2Rec, setDia2Rec] = useState(recurring?.dia2?.toString() || '28');

  // Manual extra income inputs
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [fuenteMan, setFuenteMan] = useState('');
  const [tipoMan, setTipoMan] = useState<'Fijo' | 'Variable'>('Fijo');
  const [montoMan, setMontoMan] = useState('');
  const [fechaMan, setFechaMan] = useState(() => new Date().toISOString().slice(0, 10));

  const handleSaveRecurring = (e: React.FormEvent) => {
    e.preventDefault();
    const montoVal = parseFloat(montoRec) || 0;
    const dia1Val = parseInt(dia1Rec) || null;
    const dia2Val = parseInt(dia2Rec) || null;

    onSaveRecurring({
      fuente: fuenteRec.trim() || 'Sueldo',
      monto: montoVal,
      dia1: dia1Val,
      dia2: dia2Val
    });
  };

  const handleAddManualIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuenteMan || !montoMan || !fechaMan) return;

    onAddIncome({
      fuente: fuenteMan.trim(),
      tipo: tipoMan,
      monto: parseFloat(montoMan) || 0,
      fecha: fechaMan
    });

    setFuenteMan('');
    setMontoMan('');
    setFechaMan(new Date().toISOString().slice(0, 10));
    setTipoMan('Fijo');
    setIsFormOpen(false);
  };

  // Next paycheck display text
  const renderNextPaycheckText = () => {
    if (!recurring || !recurring.monto || (!recurring.dia1 && !recurring.dia2)) {
      return 'Configura tu sueldo para que se registre solo cada quincena.';
    }
    const hoy = new Date();
    const dias = [recurring.dia1, recurring.dia2].filter((d): d is number => d !== null).sort((a, b) => a - b);
    if (dias.length === 0) return 'Configura tu sueldo quincenal.';
    
    const proximoDia = dias.find(d => d > hoy.getDate()) || dias[0];
    const totalMes = recurring.monto * 2;
    return `Próximo pago automático: día ${proximoDia} · ${formatMXN(recurring.monto)} por quincena (${formatMXN(totalMes)} al mes).`;
  };

  const sortedIncomes = [...incomes].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  return (
    <div className="space-y-6">
      {/* SECTION 1: RECURRING SALARY */}
      <div>
        <h2 className="text-xl font-bold text-text-heading tracking-tight">
          Tu sueldo quincenal
        </h2>
        <p className="text-xs text-text-muted font-medium mt-0.5">
          Se registra de manera automática en el mes cada vez que se alcanza la fecha especificada.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-card-default border border-gray-100">
        <form onSubmit={handleSaveRecurring} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          {/* Fuente */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Nombre o Fuente
            </label>
            <input
              type="text"
              value={fuenteRec}
              onChange={(e) => setFuenteRec(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-medium"
            />
          </div>

          {/* Monto por Quincena */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Monto por Quincena
            </label>
            <input
              type="number"
              value={montoRec}
              onChange={(e) => setMontoRec(e.target.value)}
              min="0"
              step="0.01"
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-mono font-medium"
            />
          </div>

          {/* Día Pago 1 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Día de Pago 1
            </label>
            <input
              type="number"
              value={dia1Rec}
              onChange={(e) => setDia1Rec(e.target.value)}
              min="1"
              max="31"
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-mono font-medium"
            />
          </div>

          {/* Día Pago 2 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Día de Pago 2
            </label>
            <input
              type="number"
              value={dia2Rec}
              onChange={(e) => setDia2Rec(e.target.value)}
              min="1"
              max="31"
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-mono font-medium"
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full px-5 py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-primary-contrast rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-sm h-[44px]"
          >
            Guardar Sueldo
          </button>
        </form>

        <p className="text-xs text-text-muted font-medium mt-4 flex items-center gap-2 bg-pastel-blue/20 px-3 py-2 rounded-lg border border-pastel-blue/10">
          <Calendar className="w-3.5 h-3.5 text-brand-primary" />
          {renderNextPaycheckText()}
        </p>
      </div>

      {/* SECTION 2: OTHER INCOMES */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
        <div>
          <h2 className="text-xl font-bold text-text-heading tracking-tight">
            Otros ingresos
          </h2>
          <p className="text-xs text-text-muted font-medium mt-0.5">
            Captura manual de ingresos variables, bonos, freelance u otros extras.
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-text-body rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {isFormOpen ? 'Cerrar Formulario' : 'Agregar Ingreso'}
        </button>
      </div>

      {/* Add Income Form Container */}
      {isFormOpen && (
        <form 
          onSubmit={handleAddManualIncome}
          className="bg-white rounded-2xl p-6 shadow-pronounced border border-gray-100 space-y-4 animate-fadeIn"
        >
          <h3 className="text-sm font-bold text-text-heading uppercase tracking-wider border-b border-gray-50 pb-2">
            Nuevo Ingreso Manual
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Fuente */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Fuente / Concepto
              </label>
              <input
                type="text"
                value={fuenteMan}
                onChange={(e) => setFuenteMan(e.target.value)}
                placeholder="Ej. Nómina extra, Freelance"
                required
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-medium"
              />
            </div>

            {/* Tipo */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Tipo de Ingreso
              </label>
              <select
                value={tipoMan}
                onChange={(e) => setTipoMan(e.target.value as 'Fijo' | 'Variable')}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-primary font-medium"
              >
                <option value="Fijo">Fijo</option>
                <option value="Variable">Variable</option>
              </select>
            </div>

            {/* Monto */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Monto
              </label>
              <input
                type="number"
                value={montoMan}
                onChange={(e) => setMontoMan(e.target.value)}
                min="0"
                step="0.01"
                placeholder="Monto ganado $"
                required
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-mono font-medium"
              />
            </div>

            {/* Fecha */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Fecha del Pago
              </label>
              <input
                type="date"
                value={fechaMan}
                onChange={(e) => setFechaMan(e.target.value)}
                required
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-primary font-medium"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setFuenteMan('');
                setMontoMan('');
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-text-muted bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-primary-contrast rounded-xl text-xs font-semibold tracking-wide cursor-pointer shadow-sm"
            >
              Guardar Ingreso
            </button>
          </div>
        </form>
      )}

      {/* Income List Ledger Rows */}
      <div className="space-y-3">
        {sortedIncomes.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-gray-200 shadow-card-default">
            <p className="text-sm text-text-muted italic leading-relaxed">
              Aún no registras ingresos este mes. Configura tu sueldo quincenal o agrega depósitos manuales arriba.
            </p>
          </div>
        ) : (
          sortedIncomes.map((i) => {
            const isFijo = i.tipo === 'Fijo';
            const dateObj = new Date(i.fecha + 'T00:00:00');
            const formattedDate = dateObj.toLocaleDateString('es-MX', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            });

            return (
              <div 
                key={i.id}
                className="bg-white rounded-xl p-4 shadow-card-default border border-gray-50 flex items-center justify-between gap-4 hover:translate-y-[-1px] transition-all duration-150"
              >
                {/* Left side details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                    isFijo 
                      ? 'bg-emerald-50 border-emerald-100 text-accent-success' 
                      : 'bg-amber-50 border-amber-100 text-accent-warning'
                  }`}>
                    {isFijo ? <Award className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                  </div>
                  
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-text-heading truncate">
                      {i.fuente}
                    </h4>
                    <p className="text-[11px] text-text-muted font-medium mt-0.5 flex items-center gap-1.5">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${isFijo ? 'bg-accent-success' : 'bg-accent-warning'}`}></span>
                      Sueldo {i.tipo} · {formattedDate} {i.auto && <span className="text-[9px] bg-emerald-50 text-accent-success font-semibold border border-accent-success/15 px-1 py-0.2 rounded">Quincenal</span>}
                    </p>
                  </div>
                </div>

                {/* Right side amount & delete */}
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold font-mono text-accent-success">
                    {formatMXN(i.monto, 2)}
                  </span>
                  
                  <button
                    onClick={() => onDeleteIncome(i.id)}
                    className="w-7 h-7 rounded-full border border-gray-100 bg-white hover:bg-pastel-red/50 hover:border-accent-danger hover:text-accent-danger text-text-muted transition-all duration-150 flex items-center justify-center cursor-pointer shadow-sm"
                    title="Eliminar Ingreso"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
