import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
  onSave: () => void;
  referral?: any;
  mode: 'add' | 'edit';
}

const AddReferralModal: React.FC<Props> = ({ onClose, onSave, referral, mode }) => {
  const [formData, setFormData] = useState({
    code: "",
    discountPercentage: "",
    usageLimit: "",
    expiryDate: "",
    status: "Active"
  });

  useEffect(() => {
    if (mode === 'edit' && referral) {
      setFormData({
        code: referral.code,
        discountPercentage: referral.discountPercentage,
        usageLimit: referral.usageLimit,
        expiryDate: referral.expiryDate ? new Date(referral.expiryDate).toISOString().split('T')[0] : "",
        status: referral.status
      });
    }
  }, [mode, referral]);

  const handleSubmit = async () => {
    try {
      const url = mode === 'add' 
        ? "http://localhost:5000/api/referrals" 
        : `http://localhost:5000/api/referrals/${referral?._id}`;
      
      const method = mode === 'add' ? "POST" : "PUT";

      const payload = {
        ...formData,
        discountPercentage: Number(formData.discountPercentage),
        usageLimit: Number(formData.usageLimit),
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSave();
        onClose();
      } else {
        alert("Failed to save referral");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white w-[400px] rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{mode === 'add' ? 'Create Referral' : 'Edit Referral'}</h3>
          <button onClick={onClose}><X size={20}/></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 font-medium">Referral Code</label>
            <input 
              className="w-full border p-2 rounded mt-1" 
              placeholder="e.g. SAVE20" 
              value={formData.code}
              onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Discount Percentage (%)</label>
            <input 
              className="w-full border p-2 rounded mt-1" 
              type="number" 
              placeholder="e.g. 20" 
              value={formData.discountPercentage}
              onChange={e => setFormData({...formData, discountPercentage: e.target.value})}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Usage Limit (0 for unlimited)</label>
            <input 
              className="w-full border p-2 rounded mt-1" 
              type="number" 
              placeholder="e.g. 100" 
              value={formData.usageLimit}
              onChange={e => setFormData({...formData, usageLimit: e.target.value})}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Expiry Date</label>
            <input 
              className="w-full border p-2 rounded mt-1" 
              type="date" 
              value={formData.expiryDate}
              onChange={e => setFormData({...formData, expiryDate: e.target.value})}
            />
          </div>
          <select 
            className="w-full border p-2 rounded"
            value={formData.status}
            onChange={e => setFormData({...formData, status: e.target.value})}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button onClick={handleSubmit} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Save Code</button>
        </div>
      </div>
    </div>
  );
};

export default AddReferralModal;