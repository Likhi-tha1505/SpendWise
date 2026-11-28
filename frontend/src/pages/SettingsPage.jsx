import React, { useState } from 'react';
import {
  User,
  Lock,
  Coins,
  Bell,
  Shield,
  Save,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Mail,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR - Default)' },
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)' },
];

const SettingsPage = () => {
  const { user, updateUserProfile, logout } = useAuth();

  // Profile Form
  const [name, setName] = useState(user?.name || '');
  const [profileBio, setProfileBio] = useState(user?.profileBio || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [monthlyIncomeTarget, setMonthlyIncomeTarget] = useState(
    user?.monthlyIncomeTarget || ''
  );
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Notification Toggles
  const [budgetWarnings, setBudgetWarnings] = useState(true);
  const [budgetBreaches, setBudgetBreaches] = useState(true);
  const [goalMilestones, setGoalMilestones] = useState(true);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    await updateUserProfile({
      name,
      profileBio,
      currency,
      monthlyIncomeTarget: Number(monthlyIncomeTarget) || 0,
    });
    setSavingProfile(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      if (res.data.success) {
        toast.success('Password changed successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AppLayout
      title="Profile & Platform Settings"
      subtitle="Manage your personal preferences, preferred currency, security and notifications"
    >
      <div className="max-w-4xl space-y-6">
        {/* 1. Profile Information */}
        <Card
          title="Account Information"
          subtitle="Your personal profile and preferred valuation currency"
          icon={User}
        >
          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-secondaryText mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div>
                <label className="block font-medium text-secondaryText mb-1.5">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2 bg-elevated/40 border border-border rounded-lg text-secondaryText cursor-not-allowed"
                />
                <span className="text-[10px] text-secondaryText/70 mt-1 block">
                  Email is permanently tied to your cryptographic ledger ID
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-secondaryText mb-1.5">
                  Preferred Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-secondaryText mt-1 block">
                  INR uses Indian numbering system (e.g. ₹1,25,000.00)
                </span>
              </div>

              <div>
                <label className="block font-medium text-secondaryText mb-1.5">
                  Monthly Baseline Income Target ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  value={monthlyIncomeTarget}
                  onChange={(e) => setMonthlyIncomeTarget(e.target.value)}
                  placeholder="e.g. 85000"
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-secondaryText mb-1.5">Profile Bio</label>
              <textarea
                rows={2}
                value={profileBio}
                onChange={(e) => setProfileBio(e.target.value)}
                placeholder="Brief professional or financial management bio..."
                className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="sm" loading={savingProfile} icon={Save}>
                Save Profile Preferences
              </Button>
            </div>
          </form>
        </Card>

        {/* 2. Security & Password Update */}
        <Card
          title="Security & Password"
          subtitle="Keep your financial account protected with an encrypted credential"
          icon={Shield}
        >
          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-secondaryText mb-1.5">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full sm:w-1/2 px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-secondaryText mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div>
                <label className="block font-medium text-secondaryText mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="secondary" size="sm" loading={savingPassword} icon={Lock}>
                Update Password
              </Button>
            </div>
          </form>
        </Card>

        {/* 3. Notification Preferences */}
        <Card
          title="Notification Preferences"
          subtitle="Configure real-time automated threshold warnings"
          icon={Bell}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-elevated/40 border border-border">
              <div>
                <p className="font-semibold text-primaryText">80% Budget Threshold Warning</p>
                <p className="text-[11px] text-secondaryText mt-0.5">
                  Generate in-app notification when an active monthly envelope reaches 80% usage
                </p>
              </div>
              <input
                type="checkbox"
                checked={budgetWarnings}
                onChange={(e) => {
                  setBudgetWarnings(e.target.checked);
                  toast.success('Preference updated');
                }}
                className="w-4 h-4 rounded text-accent bg-elevated border-border"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-elevated/40 border border-border">
              <div>
                <p className="font-semibold text-primaryText">100% Budget Exceeded Alert</p>
                <p className="text-[11px] text-secondaryText mt-0.5">
                  Generate urgent alert as soon as actual spending exceeds the assigned monthly limit
                </p>
              </div>
              <input
                type="checkbox"
                checked={budgetBreaches}
                onChange={(e) => {
                  setBudgetBreaches(e.target.checked);
                  toast.success('Preference updated');
                }}
                className="w-4 h-4 rounded text-accent bg-elevated border-border"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-elevated/40 border border-border">
              <div>
                <p className="font-semibold text-primaryText">Savings Goal Milestones</p>
                <p className="text-[11px] text-secondaryText mt-0.5">
                  Receive celebration alerts when a target savings goal reaches 100% completion
                </p>
              </div>
              <input
                type="checkbox"
                checked={goalMilestones}
                onChange={(e) => {
                  setGoalMilestones(e.target.checked);
                  toast.success('Preference updated');
                }}
                className="w-4 h-4 rounded text-accent bg-elevated border-border"
              />
            </div>
          </div>
        </Card>

        {/* 4. Session & Logout */}
        <Card
          title="Session Management"
          subtitle="Sign out from your active SpendWise session"
          icon={LogOut}
        >
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold text-primaryText">Active Session</p>
              <p className="text-[11px] text-secondaryText mt-0.5">
                Connected securely as <span className="text-primaryText font-mono">{user?.email}</span>
              </p>
            </div>
            <Button variant="danger" size="sm" icon={LogOut} onClick={logout}>
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
