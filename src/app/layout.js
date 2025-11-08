import { Inter } from "next/font/google";
import "./globals.css";

// --- 1. ALL YOUR REAL IMPORTS ---
import { ClerkProvider } from '@clerk/nextjs'; // This fixes your /profile page
import { TubelightNavbar } from "@/components/tubelight-navbar"; 
import { Home, Calendar, User } from "lucide-react"; // Your real icons
import { EventProvider } from '@/context/EventContext';
import { WavyBackground } from "@/components/wavy-background";

// We are NOT importing ThemeProvider

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Easy Scheduler",
  description: "Your personal voice assistant.",
};

export default function RootLayout({ children }) {
  // --- 2. YOUR REAL NAVBAR ITEMS ---
  // Using 'link' as your tubelight-navbar.js component expects
  const navItems = [
    { name: "Home", link: "/", icon: <Home className="h-4 w-4" /> },
    { name: "Calendar", link: "/calendar", icon: <Calendar className="h-4 w-4" /> },
    { name: "Profile", link: "/profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    // --- 3. YOUR CORRECT, ORIGINAL LAYOUT ---
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <EventProvider>
            {/* Global Wavy Background covering the entire viewport */}
            <WavyBackground containerClassName="fixed inset-0 -z-10" />
            <div className="relative w-full min-h-screen flex flex-col items-center">
              {/* Fixed navbar at top */}
              <div className="fixed top-0 left-0 right-0 z-50 flex justify-center">
                <TubelightNavbar items={navItems} />
              </div>
              
              {/* Main content with padding for navbar */}
              <main className="w-full flex-1 pt-16">
                {children}
              </main>
            </div>
          </EventProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}