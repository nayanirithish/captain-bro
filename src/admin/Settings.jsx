import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { SettingsContext } from '../context/SettingsContext';
import { useAuth } from '../hooks/useAuth';
import { FaSignOutAlt } from 'react-icons/fa';

export const Settings = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { storeSettings, updateSettings, loading } = useContext(SettingsContext);

  const [minOrder, setMinOrder] = useState('150');
  const [deliveryFee, setDeliveryFee] = useState('30');
  const [storeStatus, setStoreStatus] = useState('open');
  const [storeLat, setStoreLat] = useState('17.9689');
  const [storeLng, setStoreLng] = useState('79.5941');
  const [storeAddress, setStoreAddress] = useState('Chowrasta, Warangal');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (storeSettings) {
      setMinOrder(storeSettings.min_order_value || '150');
      setDeliveryFee(storeSettings.base_delivery_fee || '30');
      setStoreStatus(storeSettings.store_status || 'open');
      setStoreLat(storeSettings.store_lat || '17.9689');
      setStoreLng(storeSettings.store_lng || '79.5941');
      setStoreAddress(storeSettings.store_address || 'Chowrasta, Warangal');
    }
  }, [storeSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await updateSettings({
        min_order_value: parseFloat(minOrder),
        base_delivery_fee: parseFloat(deliveryFee),
        store_status: storeStatus,
        store_lat: parseFloat(storeLat),
        store_lng: parseFloat(storeLng),
        store_address: storeAddress
      });
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Error saving settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (loading) return <div className="p-5 text-center text-xs font-semibold">Loading settings...</div>;

  return (
    <div className="flex-1 bg-neutral-light px-4 py-5 flex flex-col gap-4 pb-20 text-left">
      <div>
        <h2 className="text-lg font-bold text-neutral-dark">Store Settings</h2>
        <p className="text-[10px] text-neutral-dark/50 font-semibold mt-0.5">Configure system thresholds and store location</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-5 rounded-3xl border border-neutral-border flex flex-col gap-4 shadow-sm">
        {message && (
          <div className={`p-3 rounded-lg text-xs font-bold text-center ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
            {message}
          </div>
        )}

        <Input
          label="Minimum Order Value (INR)"
          type="number"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          required
        />

        <Input
          label="Standard Delivery Fee (INR)"
          type="number"
          value={deliveryFee}
          onChange={(e) => setDeliveryFee(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-neutral-dark opacity-85">
            Store Status
          </label>
          <select
            value={storeStatus}
            onChange={(e) => setStoreStatus(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-neutral-border bg-neutral-light transition-all outline-none focus:border-primary focus:bg-white text-sm font-semibold"
          >
            <option value="open">🟢 Accepting Orders (Open)</option>
            <option value="closed">🔴 Temporarily Offline (Closed)</option>
          </select>
        </div>

        <div className="border-t border-neutral-border pt-4 mt-2">
          <h3 className="text-sm font-bold text-neutral-dark mb-3">Store Location</h3>
          
          <div className="flex flex-col gap-4">
            <Input
              label="Physical Address"
              type="text"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              required
            />
            
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  label="Latitude"
                  type="number"
                  step="any"
                  value={storeLat}
                  onChange={(e) => setStoreLat(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1">
                <Input
                  label="Longitude"
                  type="number"
                  step="any"
                  value={storeLng}
                  onChange={(e) => setStoreLng(e.target.value)}
                  required
                />
              </div>
            </div>
            <p className="text-[10px] text-neutral-dark/40 font-semibold leading-tight">
              These coordinates are used as the origin point for order tracking and distance calculations.
            </p>
          </div>
        </div>

        <Button type="submit" loading={saving} className="w-full mt-4">
          Save Configurations
        </Button>
      </form>

      {/* Logout button */}
      <button
        onClick={handleLogout}
        className="w-full mt-4 py-3 bg-red-50 hover:bg-primary-light text-primary font-bold rounded-2xl text-xs transition-all border border-primary/10 flex items-center justify-center gap-2 active:scale-95"
      >
        <FaSignOutAlt />
        <span>Log Out Admin Account</span>
      </button>
    </div>
  );
};
export default Settings;
