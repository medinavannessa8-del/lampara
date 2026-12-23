import { Printer, Plus } from 'lucide-react';

export type AppView = 'generator' | 'editor' | 'library' | 'method';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  hasActiveStudy: boolean;
  onPrint: () => void;
}

export function Header({
  activeView,
  onNavigate,
  hasActiveStudy,
  onPrint,
}: HeaderProps) {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'generator', label: 'Nuevo estudio' },
    { id: 'editor', label: 'Editor' },
    { id: 'library', label: 'Biblioteca' },
    { id: 'method', label: 'Método OIA' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-stone-50/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate('generator')}
          className="font-serif text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900"
        >
          Lámpara
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900 ${
                  isActive
                    ? 'text-zinc-900 font-semibold'
                    : 'text-stone-600 hover:text-zinc-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-900"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {activeView === 'editor' && hasActiveStudy ? (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Imprimir guía</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Crear estudio</span>
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Navegación móvil"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-stone-200 px-6 py-2.5 text-sm font-medium text-stone-600"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                isActive ? 'text-blue-900 font-semibold' : 'text-stone-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
