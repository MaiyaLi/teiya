import React, { useState, useRef } from 'react';
import {
  X,
  User,
  Sun,
  Moon,
  Laptop,
  Bell,
  Shield,
  Database,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Smartphone,
  ExternalLink,
  Heart,
  Sliders,
  Camera,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TeiyaLogo } from '../common/TeiyaLogo';
import { initialProfile } from '../../data/initialData';

export const SettingsView: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    profile,
    updateProfile,
    lastSyncTime,
    isOffline,
    exportDataJSON,
    importDataJSON,
    resetToSampleData,
    clearSampleDataOnly,
    setIsAboutOpen,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [quietHoursStart, setQuietHoursStart] = useState(profile.quietHoursStart);
  const [quietHoursEnd, setQuietHoursEnd] = useState(profile.quietHoursEnd);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  const isCustomPhoto = Boolean(profile.avatar && profile.avatar !== initialProfile.avatar);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    setAvatarSuccess(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setAvatarError('Failed to read the selected photo file.');
    };
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        setAvatarError('Unable to process the selected photo.');
      };
      img.onload = () => {
        try {
          // Off-screen canvas compression with center-square crop
          const canvas = document.createElement('canvas');
          const targetSize = 256;
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setAvatarError('Could not process photo on this device.');
            return;
          }

          const minDim = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = (img.naturalWidth - minDim) / 2;
          const sy = (img.naturalHeight - minDim) / 2;

          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, targetSize, targetSize);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

          updateProfile({ avatar: compressedDataUrl });
          setAvatarSuccess('Profile photo updated successfully!');
          setTimeout(() => setAvatarSuccess(null), 3000);
        } catch {
          setAvatarError('Error processing photo.');
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setAvatarError(null);
    updateProfile({ avatar: initialProfile.avatar });
    setAvatarSuccess('Profile photo reset to default avatar.');
    setTimeout(() => setAvatarSuccess(null), 3000);
  };

  if (!isSettingsOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      quietHoursStart,
      quietHoursEnd,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importDataJSON(content);
      if (success) {
        setImportStatus('Backup restored successfully!');
        setTimeout(() => setImportStatus(null), 3000);
      } else {
        setImportStatus('Failed to parse backup file. Please check file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeiyaLogo size={28} />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                Settings & Companion Profile
              </h2>
              <span className="text-xs text-[#7C8497] dark:text-[#AAB4C8] truncate block">
                Teiya v1.0 · A little care in every day
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 sm:space-y-6">
          {/* SECTION 1: Profile */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                User Profile
              </h3>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F7F8FC] dark:bg-[#202A3D]/40 border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4">
              {/* Circular Avatar with Camera overlay */}
              <div
                className="relative group cursor-pointer shrink-0"
                onClick={() => avatarInputRef.current?.click()}
                title="Tap to change photo"
              >
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-2 border-[#8297D8]/50 shrink-0 bg-[#E9EAF8] shadow-xs">
                  <img
                    src={profile.avatar || initialProfile.avatar}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = initialProfile.avatar;
                    }}
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#8297D8] text-white flex items-center justify-center shadow-xs border-2 border-white dark:border-[#202A3D]">
                  <Camera className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* User details and photo actions */}
              <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <div>
                  <div className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                    {profile.name}
                  </div>
                  <div className="text-xs text-[#7C8497] truncate">{profile.email}</div>
                  <div className="text-[11px] text-[#8297D8] font-medium mt-0.5">
                    {isCustomPhoto ? 'Custom profile photo' : 'Teiya Companion avatar'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="text-[11px] px-3 py-1.5 rounded-xl bg-[#8297D8] text-white hover:bg-[#6e85cf] flex items-center gap-1.5 transition-colors font-medium min-h-[32px]"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isCustomPhoto ? 'Change Photo' : 'Choose Photo'}</span>
                  </button>

                  {isCustomPhoto && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5 transition-colors font-medium min-h-[32px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {avatarError && (
                  <div className="text-[11px] text-rose-500 font-medium">{avatarError}</div>
                )}
                {avatarSuccess && (
                  <div className="text-[11px] text-emerald-500 font-medium">{avatarSuccess}</div>
                )}
              </div>

              {/* Hidden file input for native image picker */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoFileChange}
              />
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#7C8497] mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#7C8497] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all min-h-[38px]"
              >
                Update Profile Info
              </button>
            </form>
          </section>

          {/* SECTION 2: Appearance & Theme */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Appearance
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => updateProfile({ theme: 'light' })}
                className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1.5 border transition-all min-w-0 ${
                  profile.theme === 'light'
                    ? 'border-[#8297D8] bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] font-bold shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-[#7C8497]'
                }`}
              >
                <Sun className="w-4.5 h-4.5 shrink-0" />
                <span className="text-xs truncate">Light</span>
              </button>

              <button
                onClick={() => updateProfile({ theme: 'dark' })}
                className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1.5 border transition-all min-w-0 ${
                  profile.theme === 'dark'
                    ? 'border-[#8297D8] bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] font-bold shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-[#7C8497]'
                }`}
              >
                <Moon className="w-4.5 h-4.5 shrink-0" />
                <span className="text-xs truncate">Dark</span>
              </button>

              <button
                onClick={() => updateProfile({ theme: 'system' })}
                className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1.5 border transition-all min-w-0 ${
                  profile.theme === 'system'
                    ? 'border-[#8297D8] bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] font-bold shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-[#7C8497]'
                }`}
              >
                <Laptop className="w-4.5 h-4.5 shrink-0" />
                <span className="text-xs truncate">System</span>
              </button>
            </div>
          </section>

          {/* SECTION 3: Notifications & Quiet Hours */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Reminders & Quiet Hours
              </h3>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
                    Enable In-App Reminders
                  </div>
                  <div className="text-[11px] text-[#7C8497] truncate">
                    Quiet, gentle banners for scheduled priorities
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={profile.notificationsEnabled}
                  onChange={(e) => updateProfile({ notificationsEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-[#8297D8] shrink-0"
                />
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#7C8497]">Quiet Hours (no interruptions):</span>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <input
                    type="time"
                    value={quietHoursStart}
                    onChange={(e) => setQuietHoursStart(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs"
                  />
                  <span>to</span>
                  <input
                    type="time"
                    value={quietHoursEnd}
                    onChange={(e) => setQuietHoursEnd(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: Data Management & Offline Storage */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Database className="w-4 h-4 text-[#8297D8] shrink-0" />
                <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                  Data & Offline Storage
                </h3>
              </div>
              <span className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Saved locally</span>
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8497]">Offline status:</span>
                <span className="font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                  {isOffline ? 'Working Offline' : 'Online · Ready'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8497]">Last local save:</span>
                <span className="font-mono text-[#20283A] dark:text-[#F4F6FC]">{lastSyncTime}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8497] truncate">Storage Engine:</span>
                <span className="font-medium text-[#20283A] dark:text-[#F4F6FC] truncate">
                  On-Device LocalStorage
                </span>
              </div>
            </div>

            {/* Backup & Restore Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={exportDataJSON}
                className="p-2.5 rounded-xl bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-700 hover:border-[#8297D8] text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] flex items-center justify-center gap-2 transition-colors min-h-[42px]"
              >
                <Download className="w-3.5 h-3.5 text-[#8297D8] shrink-0" />
                <span>Export Backup (JSON)</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-700 hover:border-[#8297D8] text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] flex items-center justify-center gap-2 transition-colors min-h-[42px]"
              >
                <Upload className="w-3.5 h-3.5 text-[#8297D8] shrink-0" />
                <span>Restore Backup (JSON)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {importStatus && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 text-xs text-center font-medium">
                {importStatus}
              </div>
            )}

            {/* Clear Sample data & Reset */}
            <div className="pt-1 flex flex-col sm:flex-row gap-2">
              <button
                onClick={clearSampleDataOnly}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] transition-colors min-h-[40px]"
              >
                Remove Sample Data
              </button>
              <button
                onClick={resetToSampleData}
                className="flex-1 py-2.5 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors flex items-center justify-center gap-1.5 min-h-[40px]"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>Reset to Clean Demo Data</span>
              </button>
            </div>
          </section>

          {/* SECTION 5: Native Android Roadmap & Architecture */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Native Android Architecture
              </h3>
            </div>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] leading-relaxed break-words">
              Teiya’s web companion is architected to map 1:1 to modern Android best practices:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#7C8497] font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50">
                <strong>Room:</strong> Local SQLite DB
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50">
                <strong>DataStore:</strong> User preferences
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50">
                <strong>WorkManager:</strong> Background alarms
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50">
                <strong>Firestore:</strong> Conflict-free sync
              </div>
            </div>
          </section>

          {/* SECTION 6: About Teiya & Brand Story */}
          <section className="p-4 rounded-3xl bg-gradient-to-b from-[#E9EAF8]/50 to-[#F7F8FC] dark:from-[#262E44]/40 dark:to-[#151C2B] border border-slate-200/70 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TeiyaLogo size={32} showText />
              </div>
              <button
                onClick={() => {
                  setIsSettingsOpen(false);
                  setIsAboutOpen(true);
                }}
                className="px-3 py-1 text-xs font-semibold text-[#8297D8] hover:text-[#6e85cf] bg-white dark:bg-[#202A3D] rounded-xl border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs"
              >
                About & Symbol
              </button>
            </div>

            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] leading-relaxed break-words">
              "Make everyday life a little easier, one small step at a time." The new abstract symbol represents Growth, Care, and Balance in every day. Your data remains private on your device.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
