import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="w-full h-full page-with-dots flex items-center justify-center pt-8">
      {/* We do the same fix here for the sign-up page */}
      <SignUp path="/sign-up" routing="path" afterSignUpUrl="/profile" />
    </div>
  );
}