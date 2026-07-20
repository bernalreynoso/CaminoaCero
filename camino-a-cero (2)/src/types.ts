export interface Debt {
  id: string;
  nombre: string;
  tipo: string; // 'Tarjeta de crédito' | 'Préstamo de app' | 'Préstamo personal' | 'Otro'
  inicial: number;
  actual: number;
  tasa: number; // Tasa de interés anual %
  pago: number; // Pago mensual (mínimo)
  pagoNoInteres: number; // Pago para no generar intereses
  diaLimite: number; // Día límite de pago (1-31)
  pagoElegidoTipo: 'minimo' | 'no_interes' | 'ninguno' | 'otro'; // Decisión del usuario para este mes
  pagoElegidoMonto?: number; // Monto personalizado si es 'otro'
}

export interface Expense {
  id: string;
  categoria: string;
  monto: number;
  fecha: string; // YYYY-MM-DD
  nota: string;
}

export interface Income {
  id: string;
  fuente: string;
  tipo: 'Fijo' | 'Variable';
  monto: number;
  fecha: string; // YYYY-MM-DD
  auto?: boolean; // Creado automáticamente por sueldo quincenal
}

export interface RecurringIncome {
  fuente: string;
  monto: number;
  dia1: number | null;
  dia2: number | null;
}

export type Strategy = 'avalancha' | 'bolanieve';

export interface AppState {
  debts: Debt[];
  expenses: Expense[];
  incomes: Income[];
  strategy: Strategy;
  recurring: RecurringIncome | null;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarColor: string; // e.g. 'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', etc.
  state: AppState;
}

