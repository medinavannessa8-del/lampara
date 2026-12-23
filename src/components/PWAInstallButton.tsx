import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, Smartphone, X, Check, Copy } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  if (isInstalled || Capacitor.isNativePlatform()) {
    return null;
  }

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyOrigin = async () => {
    try {
      await navigator.clipboard.writeText(currentOrigin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-2 rounded-lg border border-blue-900/20 bg-blue-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Instalar app</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
      >
        <Smartphone className="h-3.5 w-3.5 text-blue-900" aria-hidden="true" />
        <span>{isIOS ? 'Instalar en iOS' : 'Instalar en Android'}</span>
      </button>

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-serif text-xl font-semibold text-zinc-900"
                >
                  {isIOS
                    ? 'Instalar Lámpara en iPhone o iPad'
                    : 'Instalar Lámpara en Android'}
                </h3>
                <p className="mt-1 text-xs text-stone-500">
                  Aplicación web instalable (PWA) con acceso sin conexión a tus estudios guardados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-2.5 text-sm leading-relaxed text-stone-700">
                <li>
                  1. Abre esta página en <strong>Safari</strong> y toca el botón{' '}
                  <strong>Compartir</strong> en la barra inferior.
                </li>
                <li>
                  2. Desliza hacia abajo y selecciona{' '}
                  <strong>Agregar a inicio</strong>.
                </li>
                <li>
                  3. Pulsa <strong>Agregar</strong> para abrir Lámpara a pantalla completa.
                </li>
              </ol>
            ) : (
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-stone-700">
                <div>
                  <p className="font-semibold text-zinc-900">
                    Opción 1: Instalar directo desde Chrome en Android
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    Abre la dirección publicada de la app en Chrome móvil (fuera de vistas previas
                    incrustadas) y toca el menú <strong>⋮ → Instalar aplicación</strong> o{' '}
                    <strong>Agregar a la pantalla principal</strong>.
                  </p>
                </div>

                <div className="border-t border-stone-200 pt-4">
                  <p className="font-semibold text-zinc-900">
                    Opción 2: Generar el archivo .apk descargable
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    Copia la dirección de esta app ya configurada como PWA y pégala en{' '}
                    <strong>pwabuilder.com</strong> para descargar un paquete <code>.apk</code>{' '}
                    listo para instalar en Android.
                  </p>

                  {currentOrigin && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={currentOrigin}
                        aria-label="Dirección de la PWA"
                        className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 font-mono text-xs text-stone-700"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopyOrigin()}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-900 hover:bg-stone-50 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                            <span>Copiada</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-6 w-full rounded-xl bg-stone-100 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-stone-200 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
