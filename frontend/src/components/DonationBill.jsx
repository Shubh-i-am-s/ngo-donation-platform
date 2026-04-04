import React, { useRef } from 'react';
import { Download, ArrowLeft, CheckCircle2, Building2, User, Calendar, Hash, IndianRupee, Heart } from 'lucide-react';

const DonationBill = ({ donorName, ngoName, amount, transactionId, date, onBack }) => {
  const billRef = useRef(null);

  const formattedDate = date 
    ? new Date(date).toLocaleDateString('en-IN', { 
        year: 'numeric', month: 'long', day: 'numeric', 
        hour: '2-digit', minute: '2-digit' 
      }) 
    : new Date().toLocaleDateString('en-IN');

  const handleDownload = () => {
    // Create a simple text-based receipt for download
    const receiptText = `
═══════════════════════════════════════════
           SAMAJSEVA - DONATION RECEIPT
═══════════════════════════════════════════

  Transaction ID:   ${transactionId}
  Date:             ${formattedDate}

───────────────────────────────────────────
  DONOR INFORMATION
───────────────────────────────────────────
  Name:             ${donorName}

───────────────────────────────────────────
  RECIPIENT ORGANIZATION
───────────────────────────────────────────
  NGO:              ${ngoName}

───────────────────────────────────────────
  PAYMENT DETAILS
───────────────────────────────────────────
  Amount:           ₹${amount}
  Status:           COMPLETED ✓
  Mode:             Online Payment Gateway

═══════════════════════════════════════════
  This is a computer-generated receipt.
  Thank you for your generous contribution!
═══════════════════════════════════════════
    `.trim();

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SamajSeva_Receipt_${transactionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-lg mx-auto" ref={billRef}>
      {/* Main Bill Card */}
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 w-32 h-32 border-2 border-white rounded-full" />
            <div className="absolute bottom-4 right-4 w-24 h-24 border-2 border-white rounded-full" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-white rounded-full" />
          </div>
          
          <div className="relative z-10">
            <div className="h-16 w-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30">
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black tracking-tight mb-1">DONATION RECEIPT</h2>
            <p className="text-emerald-100 text-sm font-medium">SamajSeva Platform</p>
          </div>
        </div>

        {/* Amount highlight */}
        <div className="bg-emerald-50 border-b border-emerald-100 py-6 text-center">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Amount Contributed</p>
          <div className="flex items-center justify-center gap-1">
            <IndianRupee className="h-8 w-8 text-emerald-700" />
            <span className="text-5xl font-black text-emerald-700 tracking-tight">{amount}</span>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>PAYMENT SUCCESSFUL</span>
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-5">
          {/* Transaction ID */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="h-10 w-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Hash className="h-5 w-5 text-indigo-600" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transaction ID</p>
              <p className="text-sm font-bold text-slate-800 truncate font-mono">{transactionId}</p>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="h-10 w-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Calendar className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date & Time</p>
              <p className="text-sm font-bold text-slate-800">{formattedDate}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-slate-200 my-2" />

          {/* Donor */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Donor</p>
              <p className="text-sm font-bold text-slate-800">{donorName}</p>
            </div>
          </div>

          {/* NGO */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="h-10 w-10 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recipient NGO</p>
              <p className="text-sm font-bold text-slate-800">{ngoName}</p>
            </div>
          </div>
        </div>

        {/* Thank you message */}
        <div className="mx-6 mb-6 bg-gradient-to-r from-indigo-50 to-rose-50 rounded-2xl p-5 text-center border border-indigo-100/50">
          <Heart className="h-6 w-6 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700">Thank you for your generosity!</p>
          <p className="text-xs text-slate-500 mt-1">Your contribution makes a real difference.</p>
        </div>

        {/* Actions */}
        <div className="p-6 pt-0 flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-lg shadow-slate-900/20 transition-all text-sm"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-100 py-3 text-center">
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
            Computer Generated Receipt • SamajSeva
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonationBill;
