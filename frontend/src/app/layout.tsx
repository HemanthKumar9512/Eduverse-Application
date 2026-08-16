import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { VoiceAssistant } from '@/components/voice-assistant';

export const metadata: Metadata = {
  title: 'EduVerse AI - Real-Time Multi-Agent Student Operating System',
  description: 'The World\'s First Real-Time NLP-Powered Student Growth Operating System with 10 Autonomous AI Agents.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-white antialiased selection:bg-indigo-500 selection:text-white">
        <div className="bg-aurora" aria-hidden="true">
          <div className="aurora-orb indigo" />
          <div className="aurora-orb purple" />
          <div className="aurora-orb emerald" />
          <div className="aurora-grid" />
        </div>
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <div className="flex min-h-[calc(100vh-65px)]">
              <Sidebar />
              <main className="flex-1 p-6 overflow-y-auto">
                <div className="page-fade">
                  {children}
                </div>
              </main>
            </div>
            <VoiceAssistant />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
