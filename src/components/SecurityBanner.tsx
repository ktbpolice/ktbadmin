'use client';

import { AlertTriangle, KeyRound } from 'lucide-react';

interface Props {
  isDefaultPin: boolean;
  onChangePinClick: () => void;
}

export default function SecurityBanner({ isDefaultPin, onChangePinClick }: Props) {
  if (!isDefaultPin) return null;

  return (
    <div className="bg-amber-50 border-l-4 border-red-600 p-4 rounded-r-xl shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-red-800">
            แจ้งเตือนความปลอดภัย: คุณยังใช้รหัส PIN เริ่มต้น (4 ตัวท้ายบัตรประชาชน)
          </h3>
          <p className="text-xs text-red-700 mt-0.5">
            ระบบอนุญาตให้ใช้งานรหัส PIN เดิมต่อไปได้ แต่เพื่อความปลอดภัยของข้อมูลกำลังพลและประวัติการลา แนะนำให้เปลี่ยนรหัส PIN ใหม่ทันที
          </p>
        </div>
      </div>
      <button
        onClick={onChangePinClick}
        className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 shrink-0 transition"
      >
        <KeyRound className="w-4 h-4" />
        เปลี่ยนรหัส PIN
      </button>
    </div>
  );
}