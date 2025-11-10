import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";

export default function Page() {
  return (
    <div className="w-full h-full page-with-dots flex items-center justify-center">
      {/* This is the new fix. We are telling Clerk that this page's 
        path is "/sign-in", so it knows how to handle redirects.
      */}
      <SignIn 
        path="/sign-in" 
        routing="path" 
        afterSignInUrl="/profile"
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
          },
        }}
      />
    </div>
  );
}