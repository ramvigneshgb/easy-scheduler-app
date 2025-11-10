import { Inter } from "next/font/google";
import "./globals.css";

// --- 1. ALL YOUR REAL IMPORTS ---
import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { TubelightNavbar } from "@/components/tubelight-navbar"; 
import { Home, Calendar, User } from "lucide-react";
import { EventProvider } from '@/context/EventContext';
import { WavyBackground } from "@/components/wavy-background";
// We no longer import GlobalEventWrapper

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Easy Scheduler",
  description: "Your personal voice assistant.",
};

export default function RootLayout({ children }) {
  const navItems = [
    { name: "Home", link: "/", icon: <Home className="h-4 w-4" /> },
    { name: "Calendar", link: "/calendar", icon: <Calendar className="h-4 w-4" /> },
    { name: "Profile", link: "/profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorBackground: 'rgba(0, 0, 0, 0.2)',
          colorInputBackground: 'rgba(255, 255, 255, 0.05)',
          colorInputText: '#ffffff',
          colorPrimary: '#6366f1',
          colorText: '#ffffff',
          colorTextSecondary: 'rgba(255, 255, 255, 0.7)',
          borderRadius: '0.75rem',
        },
        elements: {
          rootBox: 'backdrop-blur-md',
          card: 'bg-black/20 backdrop-blur-md border border-white/10 shadow-xl',
          headerTitle: 'text-white',
          headerSubtitle: 'text-white/70',
          socialButtonsBlockButton: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
          formButtonPrimary: 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600',
          formFieldInput: 'bg-white/5 border border-white/10 text-white',
          formFieldLabel: 'text-white/80',
          footerActionLink: 'text-blue-400 hover:text-blue-300',
          identityPreviewText: 'text-white',
          identityPreviewEditButton: 'text-white/70 hover:text-white',
          navbarButton: 'text-white hover:bg-white/10',
          userButtonBox: 'backdrop-blur-md',
          userButtonPopoverCard: 'bg-black/20 backdrop-blur-md border border-white/10',
          userButtonPopoverActions: 'text-white',
          userButtonPopoverActionButton: 'text-white hover:bg-white/10',
          userButtonPopoverFooter: 'text-white/70',
          userPreview: 'text-white',
          userPreviewTextContainer: 'text-white',
          accountSwitcher: 'bg-black/20 backdrop-blur-md',
          accountSwitcherItem: 'text-white hover:bg-white/10',
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <EventProvider>
            <WavyBackground containerClassName="fixed inset-0 -z-10" />
            <div className="relative w-full min-h-screen flex flex-col items-center">
              <div className="fixed top-0 left-0 right-0 z-50 flex justify-center">
                <TubelightNavbar items={navItems} />
              </div>
              
              <main className="w-full flex-1 pt-16">
                {/* We just render children directly, no wrapper */}
                {children}
              </main>
            </div>
          </EventProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}