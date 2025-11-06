import { ClerkProvider } from '@clerk/nextjs'; // <-- NEW: Import Clerk
import { dark } from '@clerk/themes';
import "./globals.css";
import { TubelightNavbar } from "@/components/tubelight-navbar";
import { Home as HomeIcon, User, Briefcase } from "lucide-react";

export const metadata = {
  title: "Easy Scheduler",
  description: "Your personal voice assistant.",
};

// Define the nav items once, right here
const navItems = [
  { name: "Home", url: "/", icon: <HomeIcon className="h-4 w-4 text-neutral-500" /> },
  { name: "Calendar", url: "/calendar", icon: <Briefcase className="h-4 w-4 text-neutral-500" /> },
  { name: "Profile", url: "/profile", icon: <User className="h-4 w-4 text-neutral-500" /> },
];

export default function RootLayout({ children }) {
  return (
    // --- NEW: Wrap everything in <ClerkProvider> ---
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      appearance={{
        baseTheme: dark, // Use Clerk's dark theme preset
      }}
    >
      <html lang="en">
        <body className="relative w-full h-screen bg-black flex flex-col">
          
          <div className="fixed top-0 inset-x-0 w-full z-50">
            <TubelightNavbar items={navItems} />
          </div>

          <main className="flex-1 overflow-y-auto pt-16">
            {children} 
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}