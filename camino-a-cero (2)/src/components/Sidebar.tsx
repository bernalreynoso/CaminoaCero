import React from 'react';
import { LayoutDashboard, CreditCard, Receipt, Wallet, Calendar, ChevronDown, Plus, Trash2, Check } from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  todayString: string;
  profiles: UserProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onAddProfile: (name: string, color: string) => void;
  onDeleteProfile: (id: string) => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  todayString,
  profiles,
  activeProfileId,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile
}: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isAdding, setIsAdding] = React.useState(false);
  const [newProfileName, setNewProfileName] = React.useState('');
  const [selectedColor, setSelectedColor] = React.useState('bg-brand-primary');

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

  const colors = [
    { name: 'Azul', value: 'bg-brand-primary' },
    { name: 'Rosa', value: 'bg-pink-500' },
    { name: 'Naranja', value: 'bg-amber-500' },
    { name: 'Verde', value: 'bg-emerald-500' },
    { name: 'Morado', value: 'bg-purple-500' },
    { name: 'Rojo', value: 'bg-rose-500' },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    onAddProfile(newProfileName.trim(), selectedColor);
    setNewProfileName('');
    setIsAdding(false);
    setIsOpen(false);
  };

  const navItems = [
    { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
    { id: 'deudas', label: 'Deudas', icon: CreditCard },
    { id: 'gastos', label: 'Gastos', icon: Receipt },
    { id: 'ingresos', label: 'Ingresos', icon: Wallet },
  ];

  return (
    <aside className="w-full lg:w-[260px] lg:min-w-[260px] bg-canvas-outer border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col h-auto lg:h-screen sticky top-0 z-40 shadow-sm lg:shadow-none">
      {/* Brand Logo Area */}
      <div className="px-5 py-4 lg:p-8 border-b border-gray-200/60 flex items-center justify-between lg:justify-start gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-brand-primary flex items-center justify-center text-white shadow-md font-bold text-base lg:text-lg select-none">
            C
          </div>
          <h1 className="text-lg lg:text-xl font-bold text-text-heading tracking-tight">
            Camino a Cero
          </h1>
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <Calendar className="w-3.5 h-3.5 text-text-muted" />
          <span className="text-[11px] font-bold text-text-muted">
            {todayString.split(',')[1] || todayString}
          </span>
        </div>
      </div>

      {/* Profile Bar */}
      <div className="px-5 py-3 lg:px-8 lg:py-4 bg-gray-50 border-b border-gray-200/60 flex items-center justify-between relative z-50">
        <div className="flex items-center gap-2.5">
          {/* Active Profile Avatar */}
          <div className={`w-6 h-6 lg:w-7 lg:h-7 rounded-full ${activeProfile.avatarColor} flex items-center justify-center text-white text-[11px] lg:text-xs font-bold uppercase select-none shadow-sm`}>
            {activeProfile.name.charAt(0)}
          </div>
          <div className="text-left">
            <span className="text-[10px] uppercase tracking-wider font-bold text-text-muted block leading-none mb-0.5">
              Perfil Activo
            </span>
            <span className="text-xs font-bold text-text-heading leading-none">
              {activeProfile.name}
            </span>
          </div>
        </div>

        {/* Change Profile Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-text-muted hover:text-text-body hover:border-gray-300 transition-all cursor-pointer shadow-sm"
        >
          <span>Cambiar</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute right-5 lg:right-auto lg:left-8 top-full mt-1.5 w-[240px] bg-white rounded-xl shadow-lg border border-gray-200/80 p-2 space-y-1.5 animate-fadeIn">
            {!isAdding ? (
              <>
                <div className="px-2 py-1 text-[10px] uppercase font-bold text-text-muted tracking-wider border-b border-gray-100 pb-1.5">
                  Seleccionar Perfil
                </div>
                <div className="max-h-[160px] overflow-y-auto space-y-1 scrollbar-none">
                  {profiles.map(p => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all ${
                        p.id === activeProfileId
                          ? 'bg-pastel-blue text-brand-primary font-bold'
                          : 'hover:bg-gray-50 text-text-body'
                      }`}
                      onClick={() => {
                        onSelectProfile(p.id);
                        setIsOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-5.5 h-5.5 rounded-full ${p.avatarColor} flex items-center justify-center text-white text-[10px] font-bold uppercase`}>
                          {p.name.charAt(0)}
                        </div>
                        <span className="text-xs">{p.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        {p.id === activeProfileId && (
                          <Check className="w-3.5 h-3.5 text-brand-primary" />
                        )}
                        {profiles.length > 1 && p.id !== 'principal' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteProfile(p.id);
                            }}
                            className="p-1 text-gray-400 hover:text-accent-danger rounded-md hover:bg-gray-100 transition-colors"
                            title="Eliminar Perfil"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdding(true)}
                  className="w-full mt-1.5 flex items-center justify-center gap-1.5 py-2 text-[11px] font-bold text-brand-primary hover:bg-pastel-blue/50 rounded-lg transition-colors border border-dashed border-brand-primary/20 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Crear Nuevo Perfil
                </button>
              </>
            ) : (
              <form onSubmit={handleCreate} className="p-2 space-y-3">
                <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                  Nuevo Perfil
                </div>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="Nombre de perfil..."
                  maxLength={16}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  autoFocus
                />
                
                {/* Color selection */}
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-text-muted">Color de Avatar</span>
                  <div className="grid grid-cols-6 gap-1">
                    {colors.map(c => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setSelectedColor(c.value)}
                        className={`w-6 h-6 rounded-full ${c.value} flex items-center justify-center text-white relative transition-transform ${selectedColor === c.value ? 'scale-110 ring-2 ring-brand-primary ring-offset-1' : 'opacity-80 hover:opacity-100'}`}
                      >
                        {selectedColor === c.value && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setNewProfileName('');
                    }}
                    className="flex-1 py-1.5 text-[11px] font-bold text-text-muted bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1.5 text-[11px] font-bold text-white bg-brand-primary hover:bg-brand-primary-dark rounded-lg cursor-pointer"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Date & Subtext - Only on desktop */}
      <div className="hidden lg:flex px-8 py-4 border-b border-gray-200/40 items-center gap-2.5">
        <Calendar className="w-4 h-4 text-text-muted flex-shrink-0" />
        <p className="text-xs font-semibold text-text-muted leading-relaxed">
          {todayString}
        </p>
      </div>

      {/* Navigation List - Horizontal on mobile, vertical on desktop */}
      <nav className="px-4 py-2.5 lg:py-6 flex flex-row lg:flex-col overflow-x-auto lg:overflow-y-auto flex-nowrap lg:flex-wrap space-x-1.5 lg:space-x-0 lg:space-y-2 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 lg:gap-3 px-3.5 py-2 lg:px-4 lg:py-3 rounded-lg lg:rounded-[10px] transition-all duration-200 text-left cursor-pointer whitespace-nowrap text-xs lg:text-sm flex-shrink-0 ${
                isActive
                  ? 'bg-pastel-blue text-brand-primary font-semibold shadow-sm'
                  : 'bg-transparent text-text-muted hover:text-text-body hover:bg-gray-200/30'
              }`}
            >
              <Icon className="w-4 h-4 lg:w-5 lg:h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer / Info Card with Sleek Interface Style - Only on desktop */}
      <div className="hidden lg:block p-6">
        <div className="p-4 rounded-2xl bg-white shadow-sm border border-gray-150/80 relative overflow-hidden">
          {/* Subtle Decorative Dot Matrix Accent */}
          <div className="absolute right-2 bottom-2 opacity-25 flex flex-col gap-1 select-none pointer-events-none">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-1">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="w-1 h-1 rounded-full bg-text-muted" />
                ))}
              </div>
            ))}
          </div>

          <div className="relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5 text-text-muted">
              Estrategia Activa
            </p>
            <div className="w-full h-2 rounded-full mb-2 bg-canvas-outer">
              <div className="h-full rounded-full w-2/3 bg-brand-primary"></div>
            </div>
            <p className="text-xs text-text-body font-medium">
              Sleek Financial Model v1.0
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
