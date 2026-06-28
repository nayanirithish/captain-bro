import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderContext } from '../context/OrderContext';
import { useAuth } from '../hooks/useAuth';
import { formatPrice } from '../utils/formatPrice';
import { getAssignedOrders } from '../services/riderService';
import { uploadProfileImage } from '../supabase/storage';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { FaUserCircle, FaEnvelope, FaPhone, FaMotorcycle, FaCoins, FaCheckCircle, FaSignOutAlt, FaEdit, FaTimes } from 'react-icons/fa';

export const Profile = () => {
  const navigate = useNavigate();
  const { currentUser, logout, updateProfile } = useAuth();
  const { orders, fetchOrders } = useContext(OrderContext);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchRiderOrders = async () => {
      setLoading(true);
      try {
        await fetchOrders();
        if (currentUser) {
          const data = await getAssignedOrders(currentUser.uid);
          setAssigned(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRiderOrders();
  }, [orders.length, currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error(err);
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

  const completedCount = assigned.filter(o => o.riderId === currentUser?.uid && o.status === 'delivered').length;
  const cashCollected = assigned
    .filter(o => o.riderId === currentUser?.uid && o.status === 'delivered' && o.paymentMethod === 'cod')
    .reduce((acc, o) => acc + o.total, 0);

  if (loading) return <Loader fullPage={true} />;

  return (
    <div className="flex-1 bg-neutral-light px-4 py-5 flex flex-col gap-4 pb-20 text-left">
      <div className="flex justify-between items-center mb-1">
        <div>
          <h2 className="text-lg font-bold text-neutral-dark">Rider Profile</h2>
          <p className="text-[10px] text-neutral-dark/50 font-semibold mt-0.5">Track your rider score & details</p>
        </div>
        <Button onClick={() => navigate('/rider')} variant="outline" size="sm" className="py-1.5 px-3 text-xs">
          Back
        </Button>
      </div>

      {/* Header Profile Info */}
      <div className="bg-white p-5 rounded-3xl border border-neutral-border flex items-center gap-4 shadow-sm">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-neutral-light border border-neutral-border flex items-center justify-center flex-shrink-0 text-5xl text-secondary-dark relative">
          {currentUser?.avatarUrl ? (
            <img src={currentUser.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <FaUserCircle className="absolute inset-0 w-full h-full text-secondary-dark/50 p-1" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-neutral-dark truncate leading-tight">
            {currentUser?.fullName || 'Rider Partner'}
          </h3>
          <span className="inline-block mt-1 px-2.5 py-0.5 bg-secondary-light text-secondary-dark text-[9px] font-bold rounded-full border border-secondary/15 uppercase tracking-wider">
            Rider Member
          </span>
        </div>
      </div>

      {/* Delivery Stats Box */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-neutral-border flex flex-col gap-1">
          <FaCheckCircle className="text-green-600 text-base" />
          <span className="text-[10px] font-bold text-neutral-dark/40 uppercase">Deliveries Completed</span>
          <span className="text-lg font-black text-neutral-dark leading-none">{completedCount} tasks</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-neutral-border flex flex-col gap-1">
          <FaCoins className="text-primary text-base" />
          <span className="text-[10px] font-bold text-neutral-dark/40 uppercase">COD Cash Collected</span>
          <span className="text-lg font-black text-neutral-dark leading-none">{formatPrice(cashCollected)}</span>
        </div>
      </div>

      {/* Account Info Box */}
      <div className="bg-white p-5 rounded-3xl border border-neutral-border flex flex-col gap-4 shadow-sm relative">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
            Partner Info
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
              <span className="mt-0.5">{currentUser?.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FaPhone className="text-primary text-sm" />
            <div className="flex flex-col">
              <span className="text-[9px] text-neutral-dark/45 font-bold uppercase leading-none">Phone Number</span>
              <span className="mt-0.5">{currentUser?.phone || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Logout button */}
      <button
        onClick={handleLogout}
        className="w-full mt-auto py-3 bg-red-50 hover:bg-primary-light text-primary font-bold rounded-2xl text-xs transition-all border border-primary/10 flex items-center justify-center gap-2 active:scale-95"
      >
        <FaSignOutAlt />
        <span>Log Out Partner Account</span>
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
