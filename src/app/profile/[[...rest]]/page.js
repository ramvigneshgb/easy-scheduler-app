"use client";
import { SignedIn, SignedOut, RedirectToSignIn, UserProfile } from "@clerk/nextjs";

const UserProfilePage = () => (
  <div className="w-full h-full page-with-dots flex justify-center pt-8">
    <SignedIn>
      <UserProfile path="/profile" routing="path" />
    </SignedIn>
    <SignedOut>
      <RedirectToSignIn redirectUrl="/profile" />
    </SignedOut>
  </div>
);

export default UserProfilePage;


