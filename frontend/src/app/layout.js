"use client";

import { AuthProvider } from "../lib/auth.jsx";
import "./globals.css";
import { ToastProvider } from "../components/ui/Toats.jsx";
import Sidebar from "../components/ui/sidebar";

export default function RootLayout({ children }) {
  return (
    <html lang="es">
        <AuthProvider>
      <body className="bg-slate-100">

        <ToastProvider>

          <div className="flex min-h-screen">

            <Sidebar />

            <main className="flex-1 overflow-auto">

              <header className="bg-white border-b shadow-sm px-8 py-5 flex justify-between items-center">

                <div>
                  <h1 className="text-2xl font-bold text-slate-800">
                    Sistema de Inventario
                  </h1>

                  <p className="text-sm text-slate-500">
                    Panel de Administración
                  </p>
                </div>

                <div className="flex items-center gap-3">

                  <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    A
                  </div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      Administrador
                    </p>

                    <p className="text-xs text-slate-500">
                      Bienvenido
                    </p>
                  </div>

                </div>

              </header>

              <div className="p-8">
                {children}
              </div>

            </main>

          </div>

        </ToastProvider>

      </body>
      </AuthProvider>
    </html>
  );
}