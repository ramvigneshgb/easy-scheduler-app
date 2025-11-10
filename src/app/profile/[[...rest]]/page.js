"use client";
import { SignedIn, SignedOut, RedirectToSignIn, UserProfile, SignOutButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";

const UserProfilePage = () => (
  <div className="w-full h-full page-with-dots flex flex-col items-center py-8 px-4">
    <SignedIn>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        {/* Sign Out Button - Prominently displayed */}
        <div className="w-full flex justify-end">
          <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-xl">
            <SignOutButton redirectUrl="/sign-in">
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-semibold transition-all duration-200 hover:scale-105">
                Sign Out
              </button>
            </SignOutButton>
          </div>
        </div>
        
        <UserProfile 
          path="/profile" 
          routing="path"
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
              navbarButton: 'text-white hover:bg-white/10',
              formButtonPrimary: 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600',
              formFieldInput: 'bg-white/5 border border-white/10 text-white',
              formFieldLabel: 'text-white/80',
              footerActionLink: 'text-blue-400 hover:text-blue-300',
              identityPreview: 'bg-white/5 border border-white/10',
              identityPreviewText: 'text-white',
              identityPreviewEditButton: 'text-white/70 hover:text-white',
              formButtonReset: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
              badge: 'bg-white/5 border border-white/10 text-white',
              alertText: 'text-white/80',
              dividerLine: 'bg-white/10',
              dividerText: 'text-white/50',
              formResendCodeLink: 'text-blue-400 hover:text-blue-300',
              accordionTriggerButton: 'text-white hover:bg-white/10',
              accordionContent: 'text-white/70',
              profileSection: 'border-white/10',
              profileSectionTitle: 'text-white',
              profileSectionContent: 'text-white/70',
              formFieldAction: 'text-white/70',
              verificationLink: 'text-blue-400 hover:text-blue-300',
              connectedAccount: 'bg-white/5 border border-white/10',
              connectedAccountText: 'text-white',
              connectedAccountButton: 'text-white/70 hover:text-white',
              removeResourceButton: 'text-red-400 hover:text-red-300',
              membershipRole: 'text-white/70',
              membershipRoleButton: 'text-white/70 hover:text-white',
              activeDevice: 'bg-white/5 border border-white/10',
              activeDeviceText: 'text-white',
              danger: 'text-red-400',
              destructiveButton: 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30',
              page: 'text-white',
              pageHeader: 'text-white',
              pageHeaderTitle: 'text-white',
              pageHeaderSubtitle: 'text-white/70',
              breadcrumbs: 'text-white/70',
              breadcrumbItem: 'text-white/70',
              breadcrumbItemButton: 'text-white/70 hover:text-white',
              modalCloseButton: 'text-white/70 hover:text-white',
            },
          }}
        />
      </div>
    </SignedIn>
    <SignedOut>
      <RedirectToSignIn redirectUrl="/profile" />
    </SignedOut>
  </div>
);

export default UserProfilePage;


