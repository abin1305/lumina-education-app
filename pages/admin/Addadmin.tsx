import React, { useState } from 'react';
import AddAdminModal from './AddAdminModal';

const Addadmin = () => {
  const [showModal, setShowModal] = useState(true);

  const handleClose = () => {
    setShowModal(false);
    // You might want to navigate back or close the page
    window.history.back();
  };

  const handleSave = () => {
    // Refresh or update the admin list if needed
    console.log('Admin saved successfully');
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Admin</h1>

      {showModal && (
        <AddAdminModal
          onClose={handleClose}
          onSave={handleSave}
          mode="add"
        />
      )}
    </div>
  );
};

export default Addadmin;