# Easy Scheduler: A Voice-First Scheduling Assistant

![Easy Scheduler App](https://i.imgur.com/example.png)
*(Recommended: Replace this line with a real screenshot of your app's dashboard)*

## 🚀 The Concept

**Easy Scheduler** is a modern, AI-powered web application designed to make scheduling as seamless as a conversation. Instead of clicking through clunky calendars, you simply tell the assistant what you need. It uses natural language processing to understand your commands and a global state system to keep your schedule in sync across all views.

The core philosophy is a "voice-first" experience, backed by a clean, responsive, and visually stunning "glassmorphism" interface.

## ✨ Key Features

* **🎙️ Voice Commands:** Schedule events, tasks, and alarms using natural language (e.g., "Remind me to call Mom at 5 PM" or "Set an alarm for 7 AM").
* **🗣️ Voice Feedback:** The assistant responds with a synthesized voice to confirm your schedule and provide updates.
* **💡 Natural Language Parsing:** Leverages a date-parsing engine to understand complex requests like "15 minutes before my 3 PM meeting" or "next Friday".
* **⏰ Real-time Alarms:** A persistent, global timer runs in the background. When an event is due, it fires a voice reminder or a looping alarm, no matter what page you are on.
* **⚛️ Global State Management:** Built with React Context, all events are managed globally. An event scheduled on the homepage is *instantly* visible on the full calendar view.
* **🔐 Secure User Authentication:** Full sign-in, sign-up, and profile management (with a custom glassmorphic theme) powered by **Clerk**.
* **🌐 Database Persistence:** (Future) All events will be saved to a cloud database (like Firebase or Supabase), so your schedule is saved between sessions.

## 💻 Tech Stack

* **Framework:** [Next.js](https://nextjs.org/) (React)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Authentication:** [Clerk](https://clerk.com/)
* **State Management:** React Context
* **Voice:** Browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
* **Date Parsing:** [chrono-node](https://github.com/wanasit/chrono)
* **Icons:** [Lucide React](https://lucide.dev/)

## 🏁 How to Run Locally

To get this project running on your own machine:

1.  **Clone the repository:**
    ```bash
    git clone [your-repository-url]
    cd [your-repository-name]
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    * This project requires API keys from [Clerk.com](https://clerk.com/) for authentication.
    * Create a new file named `.env.local` in the root of the project.
    * In your Clerk dashboard, find your "Publishable key" and "Secret key" and add them to the file:
        ```env
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
        CLERK_SECRET_KEY=sk_test_...
        ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app!

## 🗺️ Future Roadmap

The vision for Easy Scheduler is just beginning. Here are the next planned steps:

* [ ] **Database Integration:** Move from a temporary context state to a persistent cloud database (like Firebase Firestore) to save user events permanently.
* [ ] **Google Calendar Sync:** Add the ability to sync events to and from the user's Google Calendar.
* [ ] **AI-Powered Suggestions:** Implement a smarter AI that can, for example, find an open slot in your schedule or warn you about conflicts.
* [ ] **Cross-Platform App:** Rebuild the core logic in React Native to create a true mobile app for iOS and Android.
