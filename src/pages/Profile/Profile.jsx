import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { uploadProfileImage } from '../../supabase/storage';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { FaUserCircle, FaEnvelope, FaPhone, FaShieldAlt, FaMotorcycle, FaSignOutAlt, FaMapMarkerAlt, FaEdit, FaTimes } from 'react-icons/fa';

export const Profile = () => {
  const navigate = useNavigate();
  const { currentUser, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const openEditModal = () => {
    setEditName(currentUser?.fullName || '');
    setEditPhone(currentUser?.phone || '');
    setEditAvatar(null);
    setAvatarPreview(currentUser?.avatarUrl || '');
    setIsEditing(true);
  };

  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let newAvatarUrl = currentUser?.avatarUrl || '';
      
      if (editAvatar) {
        newAvatarUrl = await uploadProfileImage(editAvatar, currentUser.uid);
      }

      await updateProfile({
        full_name: editName,
        phone: editPhone,
        avatar_url: newAvatarUrl
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="flex-1 bg-neutral-light px-6 flex flex-col items-center justify-center text-center">
        <FaUserCircle className="text-5xl text-neutral-dark/30 mb-4" />
        <h3 className="text-base font-bold text-neutral-dark">
          Access Denied
        </h3>
        <p className="text-xs text-neutral-dark/60 font-semibold mt-1">
          Please log in to view and manage your profile details.
        </p>
        <Button onClick={() => navigate('/login')} className="mt-5" size="sm">
          Go to Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-neutral-light px-4 py-5 flex flex-col gap-4 pb-20 text-left">
      {/* Header Profile Info */}
      <div className="bg-white p-5 rounded-lg border border-neutral-border flex items-center gap-4 shadow-sm">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 text-5xl text-primary relative">
          {currentUser?.avatarUrl ? (
            <img src={currentUser.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <FaUserCircle className="absolute inset-0 w-full h-full text-primary/80 p-1" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-neutral-dark leading-tight truncate">
            {currentUser.fullName || 'Happy Customer'}
          </h3>
          <span className="inline-block mt-1 px-2.5 py-0.5 bg-primary-light text-primary text-[9px] font-bold rounded uppercase tracking-wider border border-primary/10">
            {currentUser.role || 'Customer'}
          </span>
        </div>
      </div>

      {/* Account Details Box */}
      <div className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-4 shadow-sm relative">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
            Account Details
          </h4>
          <button onClick={openEditModal} className="text-primary text-xs font-bold flex items-center gap-1 hover:underline">
            <FaEdit /> Edit
          </button>
        </div>

        <div className="flex flex-col gap-3.5 text-xs font-semibold text-neutral-dark/80">
          <div className="flex items-center gap-3">
            <FaEnvelope className="text-primary text-sm" />
            <div className="flex flex-col">
              <span className="text-[9px] text-neutral-dark/45 font-bold uppercase leading-none">Email Address</span>
              <span className="mt-0.5">{currentUser.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FaPhone className="text-primary text-sm" />
            <div className="flex flex-col">
              <span className="text-[9px] text-neutral-dark/45 font-bold uppercase leading-none">Phone Number</span>
              <span className="mt-0.5">{currentUser.phone || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses Panel */}
      <div className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-4 shadow-sm">
        <h4 className="text-xs font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
          Saved Information
        </h4>

        <button
          onClick={() => navigate('/addresses')}
          className="flex items-center justify-between p-3.5 bg-neutral-light hover:bg-neutral-border/20 rounded-md border border-neutral-border text-xs font-bold text-neutral-dark transition-all active:scale-95"
        >
          <div className="flex items-center gap-3">
            <FaMapMarkerAlt className="text-primary text-base" />
            <span>Manage Delivery Addresses</span>
          </div>
          <span className="text-neutral-dark/40">→</span>
        </button>
      </div>

      {/* Admin or Rider Shortcuts */}
      {(currentUser.role === 'admin' || currentUser.role === 'rider') && (
        <div className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-3 shadow-sm">
          <h4 className="text-xs font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
            Portal Shortcuts
          </h4>
          
          <div className="flex flex-col gap-2">
            {currentUser.role === 'admin' && (
              <Button onClick={() => navigate('/admin')} className="w-full flex gap-2">
                <FaShieldAlt />
                <span>Go to Admin Dashboard</span>
              </Button>
            )}
            {currentUser.role === 'rider' && (
              <Button onClick={() => navigate('/rider')} variant="secondary" className="w-full flex gap-2">
                <FaMotorcycle />
                <span>Go to Rider Dashboard</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Log Out Button */}
      <button
        onClick={handleLogout}
        className="w-full mt-auto py-3 bg-red-50 hover:bg-primary-light text-primary font-bold rounded-lg text-xs transition-all border border-primary/10 flex items-center justify-center gap-2 active:scale-95"
      >
        <FaSignOutAlt />
        <span>Log Out Account</span>
      </button>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-xl animate-scale-in">
            <div className="p-4 border-b border-neutral-border flex justify-between items-center bg-neutral-light">
              <h3 className="font-bold text-neutral-dark text-lg">Edit Profile</h3>
              <button 
                onClick={() => setIsEditing(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-neutral-dark/60 hover:text-neutral-dark shadow-sm border border-neutral-border"
              >
                <FaTimes />
              </button>
            </div>
            
            <form onSubmit={handleSaveProfile} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col items-center justify-center gap-2 mb-2">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20 bg-neutral-light relative shadow-sm">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <FaUserCircle className="w-full h-full text-neutral-dark/30 absolute inset-0 p-1" />
                  )}
                  <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-white text-[10px] font-bold tracking-wider uppercase">Change</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </label>
                </div>
                <p className="text-[9px] text-neutral-dark/50 font-bold uppercase tracking-wider">Tap photo to change</p>
              </div>

              <Input
                label="Full Name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                required
              />
              
              <div className="mt-2 flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1" 
                  loading={isSaving}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Profile;
