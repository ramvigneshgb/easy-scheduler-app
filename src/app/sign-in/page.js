import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="w-full h-full page-with-dots flex items-center justify-center pt-8">
      {/* This is the new fix. We are telling Clerk that this page's 
        path is "/sign-in", so it knows how to handle redirects.
      */}
      <SignIn path="/sign-in" routing="path" afterSignInUrl="/profile" />
    </div>
  );
}