'use client';

import { useState } from 'react';
import { UserCog, KeyRound, Save } from 'lucide-react';
import Swal from 'sweetalert2';
import { callGasApi, UserProfile } from '@/lib/api';

interface Props {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
}

export default function ProfileTab({ user, onUpdateUser }: Props) {
  const [form, setForm] = useState({
    rank: user.rank,
    firstName: user.firstName,
    lastName: user.lastName,
    position: user.position,
    department: user.department,
    phone: user.phone,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await callGasApi({ action: 'updateProfile', cid: user.cid, ...form });
      if (res.status === 'success') {
        const updated = { ...user, ...form };
        localStorage.setItem('kb_police_user', JSON.stringify(updated));
        onUpdateUser(updated);
        Swal.fire('บันทึกสำเร็จ', res.message || 'อัปเดตข้อมูลส่วนตัวเรียบร้อยแล้ว', 'success');
      } else {
        Swal.fire('เกิดข้อผิดพลาด', res.message, 'error');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || newPin !== confirmPin) {
      Swal.fire('รหัส PIN ไม่ถูกต้อง', 'กรุณากรอกรหัส PIN ตัวเลข 4 หลักให้ตรงกันทั้งสองช่อง', 'warning');
      return;
    }

    setSavingPin(true);
    try {
      const res = await callGasApi({ action: 'changePin', cid: user.cid, newPin });
      if (res.status === 'success') {
        const updated = { ...user, isDefaultPin: res.isDefaultPin };
        localStorage.setItem('kb_police_user', JSON.stringify(updated));
        onUpdateUser(updated);
        setNewPin('');
        setConfirmPin('');

        if (res.isDefaultPin) {
          Swal.fire(
            'บันทึกรหัส PIN แล้ว',
            'รหัส PIN ใหม่ตรงกับเลข 4 ตัวท้ายบัตรประชาชน ระบบจะยังคงแสดงแจ้งเตือนความปลอดภัย',
            'warning'
          );
        } else {
          Swal.fire('เปลี่ยนรหัส PIN สำเร็จ', 'อัปเดตรหัส PIN ใหม่เรียบร้อยแล้ว', 'success');
        }
      }
    } finally {
      setSavingPin(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* แก้ไขข้อมูลกำลังพล */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <UserCog className="w-5 h-5 text-red-800" />
          แก้ไขข้อมูลกำลังพลส่วนตัว
        </h2>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              เลขประจำตัวประชาชน (แก้ไขไม่ได้)
            </label>
            <input
              type="text"
              disabled
              value={user.cid}
              className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">ยศ</label>
            <input
              type="text"
              required
              value={form.rank}
              onChange={(e) => setForm({ ...form, rank: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">ชื่อ</label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">นามสกุล</label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">ตำแหน่ง</label>
            <input
              type="text"
              required
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">สายงาน / แผนก</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-sm"
            >
              <option value="งานอำนวยการ">งานอำนวยการ</option>
              <option value="งานป้องกันปราบปราม">งานป้องกันปราบปราม</option>
              <option value="งานสืบสวน">งานสืบสวน</option>
              <option value="งานสอบสวน">งานสอบสวน</option>
              <option value="งานจราจร">งานจราจร</option>
              <option value="งานเทคโนโลยี">งานเทคโนโลยี</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">เบอร์โทรศัพท์ติดต่อ</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="bg-red-900 hover:bg-red-800 text-white font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว'}
            </button>
          </div>
        </form>
      </div>

      {/* เปลี่ยนรหัส PIN */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <KeyRound className="w-5 h-5 text-amber-600" />
          เปลี่ยนรหัส PIN CODE
        </h2>

        <form onSubmit={handleChangePin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">รหัส PIN ใหม่ (ตัวเลข 4 หลัก)</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full p-2.5 border border-slate-300 rounded-xl text-center tracking-widest text-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">ยืนยันรหัส PIN ใหม่อีกครั้ง</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full p-2.5 border border-slate-300 rounded-xl text-center tracking-widest text-lg"
            />
          </div>

          <button
            type="submit"
            disabled={savingPin}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {savingPin ? 'กำลังอัปเดต...' : 'อัปเดตรหัส PIN'}
          </button>
        </form>
      </div>
    </div>
  );
}