import React, { useEffect, useMemo, useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { BOARDS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import type { PageRoute } from '../types';

interface ProfilePageProps {
  onNavigate: (route: PageRoute) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { user, profile, updateMyProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { setLang } = useLanguage();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [board, setBoard] = useState(profile?.board || 'Federal Board');
  const [grade, setGrade] = useState(profile?.grade || 'Grade 10');
  const [preferredLanguage, setPreferredLanguage] = useState<'English' | 'Urdu'>(
    profile?.preferredLanguage || 'English'
  );
  const [parentName, setParentName] = useState(profile?.parentName || '');
  const [parentEmail, setParentEmail] = useState(profile?.parentEmail || '');
  const [notifyParent, setNotifyParent] = useState(Boolean(profile?.notifyParent));
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const availableGrades = useMemo(() => getGradesForBoard(board), [board]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setBoard(profile.board);
      setGrade(profile.grade);
      setPreferredLanguage(profile.preferredLanguage || 'English');
      setParentName(profile.parentName || '');
      setParentEmail(profile.parentEmail || '');
      setNotifyParent(Boolean(profile.notifyParent));
    }
  }, [profile]);

  if (!user || !profile) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-md mx-auto text-center space-y-4">
          <h2 className="text-2xl font-extrabold">Profile Settings</h2>
          <p className="text-sm text-[var(--mut)]">Please sign in to manage your profile and parent notifications.</p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn">
            Sign In →
          </button>
        </div>
      </section>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      await updateMyProfile({
        displayName,
        board,
        grade,
        preferredLanguage,
        parentEmail,
        parentName,
        notifyParent,
      });
      setLang(preferredLanguage === 'Urdu' ? 'ur' : 'en');
      setStatusMsg('✓ Profile and language preferences saved.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <div className="bb-panel a max-w-[680px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--ln)]">
          <div>
            <div className="text-xs font-bold text-[var(--co)] uppercase tracking-wider">
              Role: {profile.role}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{profile.displayName}</h1>
            <p className="text-xs text-[var(--mut)]">{profile.email}</p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('home');
            }}
            className="bb-btn gh sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">Full Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={120}
              className="bb-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">Primary Exam Board</label>
              <select
                value={board}
                onChange={(e) => {
                  const nextBoard = e.target.value;
                  setBoard(nextBoard);
                  const nextGrades = getGradesForBoard(nextBoard);
                  if (!nextGrades.includes(grade)) {
                    setGrade(nextGrades[0] || 'General');
                  }
                }}
                className="bb-input"
              >
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">Class / Grade Level</label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bb-input">
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">Preferred Study Language</label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value === 'Urdu' ? 'Urdu' : 'English')}
              className="bb-input"
            >
              <option value="English">English</option>
              <option value="Urdu">Urdu (اردو)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] space-y-4">
            <h2 className="text-lg font-extrabold">Parent / Guardian Email Notifications</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1.5">Parent Name</label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="e.g. Mr. Ahmed"
                  maxLength={120}
                  className="bb-input"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">Parent Email Address</label>
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@example.com"
                  maxLength={256}
                  className="bb-input"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer text-sm font-semibold">
              <input
                type="checkbox"
                checked={notifyParent}
                onChange={(e) => setNotifyParent(e.target.checked)}
                className="w-5 h-5 accent-[var(--ok)]"
              />
              <span>Automatically email my parent/guardian whenever new quiz grades are posted</span>
            </label>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold">Appearance Theme</div>
              <div className="text-xs text-[var(--mut)]">
                Currently using {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </div>
            </div>
            <button type="button" onClick={toggleTheme} className="bb-btn gh sm">
              Switch to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>

          {statusMsg && <p className="text-sm font-bold text-emerald-500">{statusMsg}</p>}

          <div className="pt-2">
            <button type="submit" disabled={saving} className="bb-btn">
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
