import { useState, useEffect } from "react";
import { Heart, Target, History, Settings, ExternalLink } from "lucide-react";
import api from "../../utils/api";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const DonorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/donations/history");
        setHistory(res.data);
      } catch (error) {
        console.error("Failed to fetch donation history", error);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:block">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
              {user?.name?.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: "overview", label: "Overview", icon: Target },
              { id: "history", label: "My Impact", icon: History },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-50 text-indigo-600 font-medium"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {activeTab === "overview" && (
          <div className="space-y-8 max-w-5xl">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome, {user?.name?.split(" ")[0]}!</h1>
                <p className="text-slate-500 mt-1">Ready to make a difference today?</p>
              </div>
              <Link
                to="/ngos"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-md shadow-indigo-600/20 flex items-center space-x-2"
              >
                <Heart className="h-4 w-4" />
                <span>Donate Now</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: "Total Donations", val: history.length, col: "bg-indigo-50 text-indigo-600" },
                { title: "Lives Impacted", val: history.length * 5 + "+", col: "bg-rose-50 text-rose-600" },
                { title: "NGOs Supported", val: new Set(history.map(h => h.ngo_name)).size, col: "bg-emerald-50 text-emerald-600" },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="text-slate-500 font-medium text-sm mb-2">{stat.title}</h3>
                  <p className={`text-4xl font-bold ${stat.col.split(" ")[1]}`}>{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Recent Activity</h2>
                <button onClick={() => setActiveTab("history")} className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center space-x-1">
                  <span>View All</span>
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>

              {history.length > 0 ? (
                <div className="space-y-4">
                  {history.slice(0, 3).map((item) => (
                     <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 transition-colors border border-transparent hover:border-indigo-100">
                     <div className="flex items-center space-x-4">
                       <div className={`h-12 w-12 rounded-xl flex items-center justify-center empty:hidden ${item.donation_type === 'money' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                         {item.donation_type === 'money' ? '₹' : '📦'}
                       </div>
                       <div>
                         <p className="font-semibold text-slate-800">{item.ngo_name}</p>
                         <p className="text-sm text-slate-500">
                           {item.donation_type === 'money' 
                             ? `Monetary Donation` 
                             : `Donated ${item.quantity}x ${item.item_name}`}
                         </p>
                       </div>
                     </div>
                     <div className="text-right">
                       <p className={`font-bold ${item.donation_type === 'money' ? 'text-emerald-600' : 'text-slate-700'}`}>
                         {item.donation_type === 'money' ? `₹${item.amount}` : 'Item'}
                       </p>
                       <p className="text-xs text-slate-400">{new Date(item.created_at).toLocaleDateString()}</p>
                     </div>
                   </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Heart className="h-12 w-12 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-500">You haven't made any donations yet.</p>
                  <Link to="/ngos" className="text-indigo-600 hover:underline mt-2 inline-block text-sm font-medium">Start exploring NGOs</Link>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "history" && (
           <div className="max-w-5xl">
             <h2 className="text-2xl font-bold text-slate-800 mb-6">Full Donation History</h2>
             {history.length > 0 ? (
               <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                 <div className="divide-y divide-slate-100">
                   {history.map((item) => (
                     <div key={item.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                       <div className="flex items-center space-x-4">
                         <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${item.donation_type === 'money' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                           {item.donation_type === 'money' ? '₹' : '📦'}
                         </div>
                         <div>
                           <p className="font-semibold text-slate-800 text-lg">{item.ngo_name}</p>
                           <p className="text-sm text-slate-500">
                             {item.donation_type === 'money' 
                               ? `Monetary Donation - TXN: ${item.transaction_id || 'N/A'}` 
                               : `Donated ${item.quantity}x ${item.item_name}`}
                           </p>
                         </div>
                       </div>
                       <div className="text-right">
                         <p className={`font-bold text-lg ${item.donation_type === 'money' ? 'text-emerald-600' : 'text-slate-700'}`}>
                           {item.donation_type === 'money' ? `₹${item.amount}` : 'Item'}
                         </p>
                         <p className="text-sm text-slate-400 mt-1">{new Date(item.created_at).toLocaleDateString()}</p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             ) : (
               <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm">
                 <History className="h-12 w-12 text-slate-200 mx-auto mb-3" />
                 <p className="text-slate-500">You haven't made any donations yet.</p>
               </div>
             )}
           </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Account Settings</h2>
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-6">
              <div className="flex items-center space-x-5 pb-6 border-b border-slate-100">
                <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-3xl">
                  {user?.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-800">{user?.name}</p>
                  <span className="bg-indigo-50 text-indigo-600 text-xs font-semibold px-2.5 py-1 rounded-full capitalize">{user?.role}</span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Full Name</p>
                  <p className="text-slate-800 font-medium">{user?.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Email Address</p>
                  <p className="text-slate-800 font-medium">{user?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Account Role</p>
                  <p className="text-slate-800 font-medium capitalize">{user?.role}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-400">To update your account details, please contact the platform administrator.</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DonorDashboard;
