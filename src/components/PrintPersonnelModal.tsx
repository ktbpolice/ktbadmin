'use client';

import { Printer, X } from 'lucide-react';
import { UserProfile } from '@/lib/api';

interface Props {
  isOpen: boolean;
  personnel: UserProfile[];
  onClose: () => void;
}

export default function PrintPersonnelModal({ isOpen, personnel, onClose }: Props) {
  if (!isOpen) return null;

  // สรุปจำนวนกำลังพลแยกตามสายงาน
  const summaryByDept = personnel.reduce<Record<string, number>>((acc, p) => {
    const dept = p.department || 'ไม่ระบุสายงาน';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  const defaultPinCount = personnel.filter((p) => p.isDefaultPin).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden my-8">
        {/* แถบเครื่องมือด้านบน (ซ่อนตอนพิมพ์) */}
        <div className="no-print bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
          <span className="text-sm font-semibold">
            รายงานสรุปข้อมูลกำลังพล สภ.กระทุ่มแบน ({personnel.length} นาย)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" />
              พิมพ์รายงาน / บันทึก PDF
            </button>
            <button
              onClick={onClose}
              className="bg-slate-700 hover:bg-slate-600 p-2 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* พื้นที่เอกสาร A4 */}
        <div id="printable-area" className="p-8 bg-white text-black text-sm">
          <div className="text-center mb-6">
            <h1 className="text-lg font-bold">
              บัญชีรายชื่อและรายงานสรุปข้อมูลกำลังพล สถานีตำรวจภูธรกระทุ่มแบน
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              ข้อมูล ณ วันที่ {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* กล่องสรุปภาพรวม */}
          <div className="grid grid-cols-3 gap-3 mb-5 text-xs">
            <div className="border border-slate-400 rounded-lg p-3">
              <p className="text-slate-600">กำลังพลทั้งหมดในระบบ</p>
              <p className="text-lg font-bold mt-0.5">{personnel.length} นาย</p>
            </div>
            <div className="border border-slate-400 rounded-lg p-3">
              <p className="text-slate-600">เปลี่ยนรหัส PIN ปลอดภัยแล้ว</p>
              <p className="text-lg font-bold text-emerald-700 mt-0.5">
                {personnel.length - defaultPinCount} นาย
              </p>
            </div>
            <div className="border border-slate-400 rounded-lg p-3">
              <p className="text-slate-600">ยังใช้ PIN เริ่มต้น (4 ตัวท้าย)</p>
              <p className="text-lg font-bold text-red-700 mt-0.5">{defaultPinCount} นาย</p>
            </div>
          </div>

          {/* สรุปแยกตามสายงาน */}
          <div className="mb-5 border border-slate-300 rounded-lg p-3 text-xs">
            <p className="font-bold mb-1.5">สรุปยอดกำลังพลแยกตามสายงาน:</p>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {Object.entries(summaryByDept).map(([dept, count]) => (
                <span key={dept}>
                  • {dept}: <b>{count}</b> นาย
                </span>
              ))}
            </div>
          </div>

          {/* ตารางรายชื่อกำลังพล */}
          <table className="w-full border-collapse border border-slate-400 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-400 p-2 text-center w-12">ลำดับ</th>
                <th className="border border-slate-400 p-2 text-left">ยศ - ชื่อ - สกุล</th>
                <th className="border border-slate-400 p-2 text-left">ตำแหน่ง</th>
                <th className="border border-slate-400 p-2 text-left">สายงาน</th>
                <th className="border border-slate-400 p-2 text-center">เบอร์โทรศัพท์</th>
                <th className="border border-slate-400 p-2 text-center">วันลาคงเหลือ</th>
              </tr>
            </thead>
            <tbody>
              {personnel.map((p, idx) => (
                <tr key={p.cid}>
                  <td className="border border-slate-400 p-1.5 text-center">{idx + 1}</td>
                  <td className="border border-slate-400 p-1.5 font-medium">
                    {p.rank}{p.firstName} {p.lastName}
                  </td>
                  <td className="border border-slate-400 p-1.5">{p.position}</td>
                  <td className="border border-slate-400 p-1.5">{p.department}</td>
                  <td className="border border-slate-400 p-1.5 text-center">{p.phone}</td>
                  <td className="border border-slate-400 p-1.5 text-center">{p.leaveQuota} วัน</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-10 flex justify-end text-xs">
            <div className="w-72 text-center space-y-1">
              <p>ตรวจถูกต้อง</p>
              <div className="h-10" />
              <p>(ลงชื่อ) ......................................................</p>
              <p>เจ้าหน้าที่งานกำลังพล / ผู้จัดทำรายงาน</p>
              <p>สถานีตำรวจภูธรกระทุ่มแบน</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}