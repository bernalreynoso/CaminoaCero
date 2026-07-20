/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ResumenTab from './components/ResumenTab';
import DeudasTab from './components/DeudasTab';
import GastosTab from './components/GastosTab';
import IngresosTab from './components/IngresosTab';
import { AppState, Debt, Expense, Income, RecurringIncome, Strategy, UserProfile } from './types';

const PROFILES_STORAGE_KEY = 'camino_cero_profiles_v1';
const ACTIVE_PROFILE_STORAGE_KEY = 'camino_cero_active_profile_id_v1';
const OLD_STORAGE_KEY = 'estado-financiero';

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function App() {
  const [activeTab, setActiveTab] = useState('resumen');
  const [todayString, setTodayString] = useState('');

  // 1. Initialize profiles list with migration from single-user storage if available
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    try {
      const savedProfiles = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (savedProfiles) {
        const parsed = JSON.parse(savedProfiles);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error parsing profiles:', e);
    }

    // Migration logic: see if user has data in the old single-user key
    let oldState: AppState | null = null;
    try {
      const savedOld = localStorage.getItem(OLD_STORAGE_KEY);
      if (savedOld) {
        const parsed = JSON.parse(savedOld);
        oldState = {
          debts: Array.isArray(parsed.debts) ? parsed.debts.map((d: any) => ({
            id: d.id || uid(),
            nombre: d.nombre || 'Deuda',
            tipo: d.tipo || 'Tarjeta de crédito',
            inicial: Number(d.inicial || d.actual || 0),
            actual: Number(d.actual || 0),
            tasa: Number(d.tasa || 0),
            pago: Number(d.pago || 0),
            pagoNoInteres: Number(d.pagoNoInteres || d.pago || 0),
            diaLimite: Number(d.diaLimite || 15),
            pagoElegidoTipo: d.pagoElegidoTipo || 'minimo',
            pagoElegidoMonto: d.pagoElegidoMonto !== undefined ? Number(d.pagoElegidoMonto) : Number(d.pago || 0)
          })) : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
          strategy: (parsed.strategy === 'bolanieve') ? 'bolanieve' : 'avalancha',
          recurring: parsed.recurring && typeof parsed.recurring === 'object' 
            ? parsed.recurring 
            : { fuente: 'Sueldo', monto: 4800, dia1: 14, dia2: 28 }
        };
      }
    } catch (e) {
      console.error('Error during migration of old state:', e);
    }

    // Standard default states for seeding
    const defaultState: AppState = oldState || {
      debts: [
        { id: uid(), nombre: 'Tarjeta BBVA Azul', tipo: 'Tarjeta de crédito', inicial: 15000, actual: 12400, tasa: 48.5, pago: 1200, pagoNoInteres: 3400, diaLimite: 16, pagoElegidoTipo: 'minimo' },
        { id: uid(), nombre: 'Préstamo Claro', tipo: 'Préstamo de app', inicial: 8000, actual: 4800, tasa: 35, pago: 950, pagoNoInteres: 1800, diaLimite: 5, pagoElegidoTipo: 'minimo' }
      ],
      expenses: [
        { id: uid(), categoria: 'Comida', monto: 420, fecha: new Date().toISOString().slice(0, 10), nota: 'Despensa quincenal' },
        { id: uid(), categoria: 'Servicios', monto: 280, fecha: new Date().toISOString().slice(0, 10), nota: 'Pago de luz CFE' }
      ],
      incomes: [
        { id: uid(), fuente: 'Sueldo', tipo: 'Fijo', monto: 4800, fecha: new Date().toISOString().slice(0, 10), auto: true }
      ],
      strategy: 'avalancha',
      recurring: { fuente: 'Sueldo', monto: 4800, dia1: 14, dia2: 28 }
    };

    const esposaState: AppState = {
      debts: [
        { id: uid(), nombre: 'Tarjeta Banamex Oro', tipo: 'Tarjeta de crédito', inicial: 12000, actual: 8900, tasa: 42.0, pago: 800, pagoNoInteres: 2500, diaLimite: 22, pagoElegidoTipo: 'minimo' }
      ],
      expenses: [
        { id: uid(), categoria: 'Súper', monto: 350, fecha: new Date().toISOString().slice(0, 10), nota: 'Artículos personales' }
      ],
      incomes: [
        { id: uid(), fuente: 'Negocio Propio', tipo: 'Variable', monto: 5000, fecha: new Date().toISOString().slice(0, 10) }
      ],
      strategy: 'avalancha',
      recurring: null
    };

    const mamaState: AppState = {
      debts: [
        { id: uid(), nombre: 'Tarjeta Liverpool Mamá', tipo: 'Tarjeta de crédito', inicial: 6000, actual: 3200, tasa: 28.0, pago: 450, pagoNoInteres: 1200, diaLimite: 10, pagoElegidoTipo: 'minimo' }
      ],
      expenses: [
        { id: uid(), categoria: 'Hogar', monto: 180, fecha: new Date().toISOString().slice(0, 10), nota: 'Gas doméstico' }
      ],
      incomes: [
        { id: uid(), fuente: 'Apoyo / Pensión', tipo: 'Fijo', monto: 3200, fecha: new Date().toISOString().slice(0, 10) }
      ],
      strategy: 'bolanieve',
      recurring: null
    };

    return [
      { id: 'principal', name: 'Mi Cuenta', avatarColor: 'bg-brand-primary', state: defaultState },
      { id: 'esposa', name: 'Esposa', avatarColor: 'bg-pink-500', state: esposaState },
      { id: 'mama', name: 'Mamá', avatarColor: 'bg-amber-500', state: mamaState },
    ];
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      const savedActive = localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
      return savedActive || 'principal';
    } catch (e) {
      return 'principal';
    }
  });

  // Derived state: Active profile and active AppState
  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0] || { id: 'principal', name: 'Mi Cuenta', avatarColor: 'bg-brand-primary', state: { debts: [], expenses: [], incomes: [], strategy: 'avalancha', recurring: null } };
  const state = activeProfile.state;

  // Helper to update the state of the currently active profile
  const updateActiveState = (newStateOrUpdater: AppState | ((prev: AppState) => AppState)) => {
    setProfiles((prevProfiles) => {
      return prevProfiles.map((p) => {
        if (p.id === activeProfileId) {
          const nextState = typeof newStateOrUpdater === 'function' 
            ? newStateOrUpdater(p.state) 
            : newStateOrUpdater;
          return { ...p, state: nextState };
        }
        return p;
      });
    });
  };

  // Keep today's date formatted in beautiful Spanish layout
  useEffect(() => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    };
    const formatted = today.toLocaleDateString('es-MX', options);
    setTodayString(formatted.charAt(0).toUpperCase() + formatted.slice(1));
  }, []);

  // Sync profiles array to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch (e) {
      console.error('Error saving profiles:', e);
    }
  }, [profiles]);

  // Sync active profile ID to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, activeProfileId);
    } catch (e) {
      console.error('Error saving active profile ID:', e);
    }
  }, [activeProfileId]);

  // Handle recurring incomes checks on mount or when recurring changes
  useEffect(() => {
    const r = state.recurring;
    if (!r || !r.monto || (!r.dia1 && !r.dia2)) return;

    const hoy = new Date();
    const dias = [r.dia1, r.dia2].filter((d): d is number => d !== null);
    let updatedIncomes = [...state.incomes];
    let stateChanged = false;

    dias.forEach((dia) => {
      const diasEnMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
      const diaReal = Math.min(dia, diasEnMes);
      
      if (diaReal > hoy.getDate()) return;

      const fechaPago = new Date(hoy.getFullYear(), hoy.getMonth(), diaReal).toISOString().slice(0, 10);
      const yaExiste = updatedIncomes.some(
        (i) => i.fuente === r.fuente && i.fecha === fechaPago && Number(i.monto) === Number(r.monto)
      );

      if (!yaExiste) {
        updatedIncomes.push({
          id: uid(),
          fuente: r.fuente,
          tipo: 'Fijo',
          monto: Number(r.monto),
          fecha: fechaPago,
          auto: true
        });
        stateChanged = true;
      }
    });

    if (stateChanged) {
      updateActiveState(prev => ({
        ...prev,
        incomes: updatedIncomes
      }));
    }
  }, [activeProfileId, state.recurring]);

  // ---------- STATED MUTATIONS ----------

  // Add Debt
  const handleAddDebt = (newDebt: Omit<Debt, 'id'>) => {
    updateActiveState((prev) => ({
      ...prev,
      debts: [...prev.debts, { ...newDebt, id: uid() }]
    }));
  };

  // Update Debt
  const handleUpdateDebt = (id: string, updatedFields: Partial<Debt>) => {
    updateActiveState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, ...updatedFields } : d))
    }));
  };

  // Delete Debt
  const handleDeleteDebt = (id: string) => {
    updateActiveState((prev) => ({
      ...prev,
      debts: prev.debts.filter((d) => d.id !== id)
    }));
  };

  // Add Expense
  const handleAddExpense = (newExpense: Omit<Expense, 'id'>) => {
    updateActiveState((prev) => ({
      ...prev,
      expenses: [...prev.expenses, { ...newExpense, id: uid() }]
    }));
  };

  // Delete Expense
  const handleDeleteExpense = (id: string) => {
    updateActiveState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id)
    }));
  };

  // Add Income
  const handleAddIncome = (newIncome: Omit<Income, 'id'>) => {
    updateActiveState((prev) => ({
      ...prev,
      incomes: [...prev.incomes, { ...newIncome, id: uid() }]
    }));
  };

  // Delete Income
  const handleDeleteIncome = (id: string) => {
    updateActiveState((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id)
    }));
  };

  // Update strategy
  const handleUpdateStrategy = (strategy: Strategy) => {
    updateActiveState((prev) => ({
      ...prev,
      strategy
    }));
  };

  // Save Recurring salary settings
  const handleSaveRecurring = (recurring: RecurringIncome) => {
    updateActiveState((prev) => ({
      ...prev,
      recurring
    }));
  };

  // Import JSON backup data
  const handleImportData = (imported: Partial<AppState>) => {
    updateActiveState({
      debts: Array.isArray(imported.debts) ? imported.debts : [],
      expenses: Array.isArray(imported.expenses) ? imported.expenses : [],
      incomes: Array.isArray(imported.incomes) ? imported.incomes : [],
      strategy: imported.strategy === 'bolanieve' ? 'bolanieve' : 'avalancha',
      recurring: imported.recurring && typeof imported.recurring === 'object' ? imported.recurring : null
    });
  };

  // Profiles management actions
  const handleAddProfile = (name: string, color: string) => {
    const newProfileId = 'user_' + uid();
    const newProfile: UserProfile = {
      id: newProfileId,
      name,
      avatarColor: color,
      state: {
        debts: [],
        expenses: [],
        incomes: [],
        strategy: 'avalancha',
        recurring: null
      }
    };
    setProfiles(prev => [...prev, newProfile]);
    setActiveProfileId(newProfileId);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const filtered = profiles.filter(p => p.id !== id);
    setProfiles(filtered);
    if (activeProfileId === id) {
      setActiveProfileId(filtered[0].id);
    }
  };

  // Tab Render Router
  const renderTabContent = () => {
    switch (activeTab) {
      case 'resumen':
        return (
          <ResumenTab 
            state={state} 
            onUpdateStrategy={handleUpdateStrategy}
            onImportData={handleImportData}
            onUpdateDebt={handleUpdateDebt}
          />
        );
      case 'deudas':
        return (
          <DeudasTab 
            debts={state.debts}
            onAddDebt={handleAddDebt}
            onDeleteDebt={handleDeleteDebt}
            onUpdateDebt={handleUpdateDebt}
          />
        );
      case 'gastos':
        return (
          <GastosTab 
            expenses={state.expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        );
      case 'ingresos':
        return (
          <IngresosTab 
            recurring={state.recurring}
            onSaveRecurring={handleSaveRecurring}
            incomes={state.incomes}
            onAddIncome={handleAddIncome}
            onDeleteIncome={handleDeleteIncome}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-canvas-outer w-full">
      {/* Persistent Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        todayString={todayString} 
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={setActiveProfileId}
        onAddProfile={handleAddProfile}
        onDeleteProfile={handleDeleteProfile}
      />

      {/* Main Panel Frame */}
      <main className="flex-1 p-3.5 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-5">
        <div className="bg-canvas-inner rounded-2xl lg:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-pronounced border border-gray-100/50 min-h-[calc(100vh-2.5rem)] lg:min-h-[calc(100vh-4rem)]">
          {renderTabContent()}
        </div>

        {/* Humble, Professional Footer */}
        <footer className="text-center text-[11px] text-text-muted leading-relaxed max-w-2xl mx-auto pt-4 pb-8">
          Los cálculos de meses restantes y fecha de libertad financiera son estimaciones basadas en los datos que capturas (saldo, tasa de interés y pago mensual) y en tu estrategia elegida. No constituyen asesoría financiera formal; ajusta tus montos si tu situación personal cambia.
        </footer>
      </main>
    </div>
  );
}

