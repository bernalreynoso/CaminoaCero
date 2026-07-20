import { Debt, Expense, Income, Strategy } from '../types';

export function mesesParaPagar(saldo: number, tasaAnual: number, pagoMensual: number): number {
  const r = (tasaAnual / 100) / 12;
  if (pagoMensual <= 0) return Infinity;
  if (r === 0) return Math.ceil(saldo / pagoMensual);
  const interesMensual = saldo * r;
  if (pagoMensual <= interesMensual) return Infinity;
  const n = -Math.log(1 - (r * saldo) / pagoMensual) / Math.log(1 + r);
  return Math.max(1, Math.ceil(n));
}

export interface SimResult {
  meses: number | null;
  fecha: Date;
  interesTotal: number;
}

export function simularLibertad(
  debts: Debt[],
  strategy: Strategy,
  ingresosMensuales: number,
  gastosMensuales: number
): SimResult {
  if (debts.length === 0) {
    return { meses: 0, fecha: new Date(), interesTotal: 0 };
  }

  const totalMinimos = debts.reduce((s, d) => s + Number(d.pago || 0), 0);
  const extra = Math.max(0, ingresosMensuales - gastosMensuales - totalMinimos);

  // Deep copy the debts so we can modify the balances during simulation
  const cuentas = debts
    .map((d) => ({
      id: d.id,
      saldo: Number(d.actual || 0),
      r: (Number(d.tasa || 0) / 100) / 12,
      pago: Number(d.pago || 0),
    }))
    .filter((d) => d.saldo > 0);

  // Sort according to strategy
  const orden = strategy === 'avalancha'
    ? [...cuentas].sort((a, b) => b.r - a.r) // Highest interest rate first
    : [...cuentas].sort((a, b) => a.saldo - b.saldo); // Smallest balance first

  let meses = 0;
  let interesTotal = 0;
  const LIMITE = 600; // 50 years limit

  while (orden.some((c) => c.saldo > 0.5) && meses < LIMITE) {
    meses++;
    let disponibleExtra = extra;

    // Apply monthly interest and minimum payment to each active debt
    orden.forEach((c) => {
      if (c.saldo <= 0) return;
      const interes = c.saldo * c.r;
      interesTotal += interes;
      c.saldo += interes;

      const pago = Math.min(c.saldo, c.pago);
      c.saldo -= pago;
    });

    // Apply extra cash flow to the highest priority debt that has balance
    for (const c of orden) {
      if (c.saldo <= 0) continue;
      const pagoExtra = Math.min(c.saldo, disponibleExtra);
      c.saldo -= pagoExtra;
      disponibleExtra -= pagoExtra;
      if (disponibleExtra <= 0) break;
    }
  }

  const fecha = new Date();
  fecha.setMonth(fecha.getMonth() + meses);

  return {
    meses: meses >= LIMITE ? null : meses,
    fecha,
    interesTotal,
  };
}

export function getMontoElegido(d: Debt): number {
  if (d.pagoElegidoTipo === 'minimo') return d.pago;
  if (d.pagoElegidoTipo === 'no_interes') return d.pagoNoInteres;
  if (d.pagoElegidoTipo === 'ninguno') return 0;
  if (d.pagoElegidoTipo === 'otro') return d.pagoElegidoMonto ?? 0;
  return d.pago;
}

export function formatMXN(val: number, decimals: number = 0): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function calcularGastosMensuales(expenses: Expense[]): number {
  const ahora = new Date();
  const delMes = expenses.filter((g) => {
    const f = new Date(g.fecha);
    return f.getFullYear() === ahora.getFullYear() && f.getMonth() === ahora.getMonth();
  });
  return delMes.reduce((s, g) => s + Number(g.monto || 0), 0);
}

export function calcularIngresosMensuales(incomes: Income[]): number {
  if (incomes.length === 0) return 0;
  // Let's filter to current month's incomes to keep it consistent and realistic
  const ahora = new Date();
  const delMes = incomes.filter((i) => {
    const f = new Date(i.fecha);
    return f.getFullYear() === ahora.getFullYear() && f.getMonth() === ahora.getMonth();
  });
  // If there are no incomes this month, fallback to sum of all incomes as fallback
  if (delMes.length === 0) {
    return incomes.reduce((s, i) => s + Number(i.monto || 0), 0);
  }
  return delMes.reduce((s, i) => s + Number(i.monto || 0), 0);
}
