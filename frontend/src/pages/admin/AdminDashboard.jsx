import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../utils/api";
import { 
  BarChart3, Users, Building, FileCheck2, 
  Wallet, ShieldCheck, CheckCircle2, XCircle, Search,
  PackageOpen, MapPin, Receipt
} from "lucide-react";
import toast from "react-hot-toast";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({ totalUsers: 0, totalNGOs: 0, totalDonations: 0, totalTransactions: 0 });
  const [transactions, setTransactions] = useState([]);
  const [pendingNGOs, setPendingNGOs] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [reports, setReports] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchPendingNGOs();
    fetchAllUsers();
    fetchTransactions();
    fetchReports();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPendingNGOs = async () => {
    try {
      const res = await api.get("/admin/ngos/pending");
      setPendingNGOs(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setAllUsers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/admin/transactions");
      setTransactions(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await api.get("/admin/reports");
      setReports(res.data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  const handleVerification = async (id, status) => {
    try {
      await api.put(`/admin/ngos/${id}/status`, { status });
      toast.success(`NGO ${status} successfully!`);
      // Refresh Lists
      fetchPendingNGOs();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:block text-slate-300">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="h-10 w-10 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center font-bold text-xl">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Administrator</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: "overview", label: "Dashboard", icon: BarChart3 },
              { id: "verifications", label: "Verifications", icon: FileCheck2, badge: pendingNGOs.length },
              { id: "users", label: "Users & NGOs", icon: Users },
              { id: "transactions", label: "Transactions", icon: Receipt },
              { id: "reports", label: "Analytics", icon: BarChart3 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-600/20 text-indigo-400 shadow-sm border border-indigo-500/30 font-medium"
                    : "hover:bg-slate-800 hover:text-white border border-transparent"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </div>
                {tab.badge > 0 && (
                  <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
              {activeTab === "overview" && "Platform Statistics"}
              {activeTab === "verifications" && "Pending NGO Verifications"}
              {activeTab === "users" && "User Management"}
              {activeTab === "transactions" && "All Transactions"}
              {activeTab === "reports" && "Platform Analytics"}
            </h1>
          </div>

          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: "Total Users", val: stats.totalUsers, icon: Users, col: "text-blue-600 bg-blue-50 border-blue-100" },
                { title: "Active NGOs", val: stats.totalNGOs, icon: Building, col: "text-amber-600 bg-amber-50 border-amber-100" },
                { title: "Donations Made", val: stats.totalDonations, icon: PackageOpen, col: "text-indigo-600 bg-indigo-50 border-indigo-100" },
                { title: "Total Funds Raised", val: `₹${stats.totalTransactions}`, icon: Wallet, col: "text-emerald-600 bg-emerald-50 border-emerald-100" },
              ].map((stat, i) => (
                <div key={i} className={`bg-white p-6 rounded-3xl border shadow-sm ${stat.col.split(' ')[2]}`}>
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-4 ${stat.col.split(' ')[1]} ${stat.col.split(' ')[0]}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-slate-500 font-medium text-sm mb-1">{stat.title}</h3>
                  <p className={`text-4xl font-bold ${stat.col.split(' ')[0]}`}>{stat.val}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "verifications" && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">Organizations awaiting approval</h3>
                <p className="text-sm text-slate-500 mt-1">Review profiles and approve/reject applications.</p>
              </div>
              
              <div className="divide-y divide-slate-100">
                {pendingNGOs.length > 0 ? (
                  pendingNGOs.map((ngo) => (
                    <div key={ngo.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="text-lg font-bold text-slate-800">{ngo.ngo_name}</h4>
                          <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-amber-200">Pending</span>
                        </div>
                        <p className="text-slate-600 mb-2 line-clamp-2 md:w-3/4">{ngo.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-slate-400"/> {ngo.location}</span>
                          <span className="flex items-center"><Users className="h-4 w-4 mr-1 text-slate-400"/> Contact: {ngo.contact_name}</span>
                          <span className="flex items-center text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">{ngo.contact_email}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3 md:flex-col md:space-x-0 md:space-y-3">
                        <button 
                          onClick={() => handleVerification(ngo.id, 'approved')}
                          className="flex-1 md:w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm shadow-emerald-600/20 flex items-center justify-center space-x-1"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Approve</span>
                        </button>
                        <button 
                          onClick={() => handleVerification(ngo.id, 'rejected')}
                          className="flex-1 md:w-full bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200 px-4 py-2 rounded-xl font-medium transition-colors flex items-center justify-center space-x-1"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <FileCheck2 className="h-16 w-16 mx-auto mb-4 text-slate-200" />
                    <p className="text-lg font-medium text-slate-700">No pending verifications</p>
                    <p className="mt-1">All registered NGOs have been reviewed.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "users" && (
             <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold text-slate-800">All Registered Users</h3>
                    <p className="text-sm text-slate-500 mt-1">Donors, NGOs, and Administrators</p>
                  </div>
                  <div className="relative">
                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                    <input type="text" placeholder="Search users..." className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-xl">ID</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3 text-right rounded-tr-xl">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-500">#{u.id}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{u.name}</td>
                          <td className="px-4 py-3">{u.email}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                              u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 
                              u.role === 'ngo' ? 'bg-rose-100 text-rose-700' : 
                              'bg-emerald-100 text-emerald-700'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-slate-400">{new Date(u.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          )}

          {activeTab === "transactions" && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6">
              <div className="mb-6">
                <h3 className="font-bold text-slate-800">All Monetary Transactions</h3>
                <p className="text-sm text-slate-500 mt-1">Full ledger of donations processed on the platform</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">TXN ID</th>
                      <th className="px-4 py-3">Donor</th>
                      <th className="px-4 py-3">NGO</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right rounded-tr-xl">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.length > 0 ? transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{t.transaction_id || `#${t.id}`}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{t.donor_name}</td>
                        <td className="px-4 py-3 text-slate-600">{t.ngo_name}</td>
                        <td className="px-4 py-3 font-bold text-emerald-600">₹{t.amount}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                            t.payment_status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 
                            t.payment_status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                            'bg-red-100 text-red-700'
                          }`}>
                            {t.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-400">{new Date(t.created_at).toLocaleDateString()}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="6" className="px-4 py-12 text-center text-slate-500">
                          <Receipt className="h-10 w-10 mx-auto mb-3 text-slate-200" />
                          <p>No transactions recorded yet.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "reports" && reports && (
            <div className="space-y-8 animate-in fade-in transition-all">
              {/* Reports Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Donation Types Breakdown */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Donations by Type</h3>
                  <div className="space-y-6">
                    {reports.donationTypes.map((type, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between text-sm font-bold text-slate-700">
                          <span className="capitalize">{type.donation_type} Donations</span>
                          <span>{type.count}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${type.donation_type === 'money' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${(type.count / reports.donationTypes.reduce((acc, curr) => acc + curr.count, 0)) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top NGOs received funds */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Top Performers (Funds)</h3>
                  <div className="space-y-4">
                    {reports.topNGOs.length > 0 ? reports.topNGOs.map((ngo, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center font-black text-xs text-slate-400">
                            {i + 1}
                          </div>
                          <span className="font-bold text-slate-700">{ngo.ngo_name}</span>
                        </div>
                        <span className="font-black text-emerald-600">₹{ngo.total_received}</span>
                      </div>
                    )) : (
                      <div className="text-center py-10 text-slate-400 italic">No monetary donations recorded yet.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Monthly Trends Table */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-8">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Monthly Growth (Last 6 Months)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-xl text-indigo-600 uppercase tracking-widest text-xs font-black">Month</th>
                        <th className="px-4 py-3 uppercase tracking-widest text-xs font-black">Total Activity</th>
                        <th className="px-4 py-3 rounded-tr-xl uppercase tracking-widest text-xs font-black text-right">Funds Generated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reports.monthlyDonations.length > 0 ? reports.monthlyDonations.map((m, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-4 font-bold text-slate-800">{new Date(m.month + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</td>
                          <td className="px-4 py-4">{m.count} records</td>
                          <td className="px-4 py-4 text-right font-black text-emerald-600">₹{m.total_amount || 0}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="3" className="px-4 py-12 text-center text-slate-400">No monthly data available yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
