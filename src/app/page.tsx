'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, CreditCard, LogIn, Info } from 'lucide-react';
import Swal from 'sweetalert2';
import { callGasApi } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [cid, setCid] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('kb_police_user');
    if (savedUser) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cid.length !== 13 || pin.length !== 4) {
      Swal.fire('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกเลขประจำตัวประชาชน 13 หลัก และรหัส PIN 4 หลัก', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await callGasApi({ action: 'login', cid, pin });
      if (res.status === 'success') {
        localStorage.setItem('kb_police_user', JSON.stringify(res.user));
        router.push('/dashboard');
      } else {
        Swal.fire('เข้าสู่ระบบไม่สำเร็จ', res.message || 'ข้อมูลไม่ถูกต้อง', 'error');
      }
    } catch (err: any) {
      Swal.fire('เชื่อมต่อไม่สำเร็จ', err.message || 'ไม่สามารถติดต่อฐานข้อมูล Google Sheets ได้', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-red-900 to-slate-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-red-900 p-6 text-center text-white border-b-4 border-amber-500">
          <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-400">
            <Shield className="w-9 h-9 text-amber-400" />
          </div>
          <h1 className="text-xl font-bold tracking-wide">สถานีตำรวจภูธรกระทุ่มแบน</h1>
          <p className="text-xs text-red-200 mt-1">KrathumBaen Police Station Management System</p>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              เลขประจำตัวประชาชน (13 หลัก)
            </label>
            <div className="relative">
              <CreditCard className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={13}
                value={cid}
                onChange={(e) => setCid(e.target.value.replace(/\D/g, ''))}
                placeholder="17499XXXXXXXX"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              รหัส PIN CODE (4 หลัก)
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none tracking-widest text-lg"
                required
              />
            </div>
            <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-start gap-2 text-xs text-slate-600">
              <Info className="w-4 h-4 text-red-800 shrink-0 mt-0.5" />
              <span>
                เข้าใช้งานครั้งแรก ให้ใส่รหัส PIN เป็น <b>เลข 4 ตัวท้ายของบัตรประชาชน</b>
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-900 hover:bg-red-800 text-white font-semibold py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="w-5 h-5" />
            {loading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ'}
          </button>
        </form>
      </div>
    </div>
  );
}