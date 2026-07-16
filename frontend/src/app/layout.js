"use client";

import { AuthProvider } from "../lib/auth.jsx";
import "./globals.css";
import { ToastProvider } from "../components/ui/Toats.jsx";
import Sidebar from "../components/ui/sidebar";


export default function RootLayout({ children }) {
  return (
    <html lang="es" >
      <head>
        <title>Toki Motos Valery</title>
      </head>
    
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

                  <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center overflow-hidden ">
  <img
    src="/moto.png"
    alt="Logo Taller"
    className="w-36 h-36 object-cover"
  />
</div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      Bienvenido
                    </p>

                    <p className="font-semibold text-slate-500">
                      Cristian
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
      <link rel="icon" href="/moto.ico" />
      </body>
      </AuthProvider>
    </html>
  );
}