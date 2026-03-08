import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
import { Search, Plus, Trash2, Edit, Copy } from "lucide-react";
import AddReferralModal from "./AddReferralModal";

interface Referral {
  _id: string;
  code: string;
  discountPercentage: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  status: string;
}

const Referrals: React.FC = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
  const [mode, setMode] = useState<'add' | 'edit'>('add');

  const fetchReferrals = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/referrals");
      if (response.ok) {
        const data = await response.json();
        setReferrals(data);
      }
    } catch (error) {
      console.error("Error fetching referrals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this referral code?")) {
      try {
        await fetch(`http://localhost:5000/api/referrals/${id}`, { method: "DELETE" });
        setReferrals(prev => prev.filter(r => r._id !== id));
      } catch (error) {
        console.error("Error deleting referral:", error);
      }
    }
  };

  const handleEdit = (referral: Referral) => {
    setSelectedReferral(referral);
    setMode('edit');
    setShowModal(true);
  };

  const handleAdd = () => {
    setSelectedReferral(null);
    setMode('add');
    setShowModal(true);
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    alert("Code copied to clipboard!");
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <div className="hidden md:block">
        <Slidebar />
      </div>
      <div className="w-full md:ml-60 p-4 md:p-8 transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold">Referrals</h2>
            <p className="text-sm text-gray-500">Admin / Referrals</p>
          </div>
          <button onClick={handleAdd} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm flex items-center gap-2">
            <Plus size={16} /> Create Code
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border rounded-md overflow-hidden">
           <div className="overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead className="bg-slate-100 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Code</th>
                <th className="text-center px-4 py-3">Discount</th>
                <th className="text-center px-4 py-3">Usage</th>
                <th className="text-center px-4 py-3">Expiry</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                 <tr><td colSpan={6} className="text-center py-4">Loading...</td></tr>
              ) : referrals.map((ref) => (
                <tr key={ref._id} className="border-t hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium flex items-center gap-2">
                    {ref.code}
                    <Copy size={14} className="cursor-pointer text-gray-400 hover:text-gray-600" onClick={() => copyToClipboard(ref.code)}/>
                  </td>
                  <td className="px-4 py-3 text-center">{ref.discountPercentage}%</td>
                  <td className="px-4 py-3 text-center">{ref.usedCount} / {ref.usageLimit === 0 ? '∞' : ref.usageLimit}</td>
                  <td className="px-4 py-3 text-center">{ref.expiryDate ? new Date(ref.expiryDate).toLocaleDateString() : 'No Expiry'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs ${ref.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {ref.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center flex justify-center gap-2">
                    <button onClick={() => handleEdit(ref)} className="text-indigo-600"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(ref._id)} className="text-red-600"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
              {!loading && referrals.length === 0 && (
                 <tr><td colSpan={6} className="text-center py-4">No referrals found</td></tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
      {showModal && (
        <AddReferralModal 
          onClose={() => setShowModal(false)} 
          onSave={fetchReferrals} 
          referral={selectedReferral}
          mode={mode}
        />
      )}
    </div>
  );
};

export default Referrals;