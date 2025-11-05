import { UserProfile } from "@clerk/nextjs";

const UserProfilePage = () => (
  <div className="w-full h-full page-with-dots flex justify-center pt-8">
    <UserProfile path="/profile" routing="path" />
  </div>
);

export default UserProfilePage;