import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RiftHub',
  description: 'Plataforma de torneios eSports para criadores, jogadores e equipes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full scroll-smooth bg-background text-foreground">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
