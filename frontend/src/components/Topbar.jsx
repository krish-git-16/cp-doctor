
import { FaCode } from "react-icons/fa";

function Topbar() {
  const handle = localStorage.getItem("cfHandle") || "Not Connected";

  return (
    <header className="h-20 bg-slate-800 border-b border-slate-700 px-8 flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">
          Welcome back! Keep improving your competitive programming.
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-600 bg-slate-900/70 px-4 py-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/15">
          <FaCode className="text-xl text-blue-400" />
        </div>

        <div>
          <p className="text-sm font-semibold text-white">
            {handle === "Not Connected" ? handle : `@${handle}`}
          </p>
          <p className="text-xs text-gray-400">
            Codeforces Profile
          </p>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
