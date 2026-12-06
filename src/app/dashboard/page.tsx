'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, LogOut, User, CalendarDays, ShieldCheck } from 'lucide-react';
import SecurityBanner from '@/components/SecurityBanner';
import ProfileTab from '@/components/ProfileTab';
import LeaveTab from '@/components/LeaveTab';
import AdminTab from '@/components/AdminTab';
import { UserProfile } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'leave' | 'profile' | 'admin'>('leave');

  useEffect(() => {
    const stored = localStorage.getItem('kb_police_user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('kb_police_user');
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-red-900 text-white shadow-md border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-amber-400 shrink-0" />
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                สถานีตำรวจภูธรกระทุ่มแบน
              </h1>
              <p className="text-[11px] text-red-200">ระบบบริหารจัดการกำลังพลและวันลา</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">
                {user.rank}
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-amber-300">
                {user.position} • {user.department}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-950 hover:bg-black/40 px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <LogOut className="w-4 h-4" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 flex-1">
        {/* แจ้งเตือนหากยังใช้ PIN 4 ตัวท้ายบัตร ปชช. */}
        <SecurityBanner
          isDefaultPin={user.isDefaultPin}
          onChangePinClick={() => setActiveTab('profile')}
        />

        {/* เมนูสลับหน้า */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveTab('leave')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
              activeTab === 'leave'
                ? 'bg-red-900 text-white shadow'
                : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            ระบบวันลาตำรวจ
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
              activeTab === 'profile'
                ? 'bg-red-900 text-white shadow'
                : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            ข้อมูลส่วนตัว / เปลี่ยน PIN
          </button>

          {user.role === 'ADMIN' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
                activeTab === 'admin'
                  ? 'bg-amber-600 text-white shadow'
                  : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              ระบบจัดการ (แอดมิน)
            </button>
          )}
        </div>

        {/* แสดงผลตามแท็บ */}
        {activeTab === 'leave' && <LeaveTab user={user} />}
        {activeTab === 'profile' && <ProfileTab user={user} onUpdateUser={setUser} />}
        {activeTab === 'admin' && user.role === 'ADMIN' && <AdminTab adminUser={user} />}
      </main>
    </div>
  );
}