import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import AIChat from "../pages/AIChat";
import { FaRobot } from "react-icons/fa";

function DashboardLayout({ children }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatFullscreen, setChatFullscreen] = useState(false);


  return (
    <div className="bg-slate-900 min-h-screen">
      <Sidebar />

      <div className="ml-64 flex flex-col min-h-screen">
        <Topbar />

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {!chatOpen && (
        <button
          onClick={() => {
            setChatOpen(true);
            setChatFullscreen(false);
          }}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-2xl text-white shadow-lg hover:bg-blue-700"
          title="Chat with CP Doctor AI"
        >
          <FaRobot />
        </button>
      )}

      <AIChat
        isOpen={chatOpen}
        isFullscreen={chatFullscreen}
        onClose={() => {
          setChatOpen(false);
          setChatFullscreen(false);
        }}
        onToggleFullscreen={() => {
          setChatFullscreen((prev) => !prev);
        }}
      />
    </div>
  );
}

export default DashboardLayout;