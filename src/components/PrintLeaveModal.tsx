'use client';

import { Printer, X } from 'lucide-react';
import { LeaveRecord } from '@/lib/api';

interface Props {
  leave: LeaveRecord | null;
  onClose: () => void;
}

function formatThaiDate(dateStr: string) {
  if (!dateStr) return '....................';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function PrintLeaveModal({ leave, onClose }: Props) {
  if (!leave) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden my-8">
        {/* แถบเครื่องมือด้านบน (ซ่อนตอนพิมพ์) */}
        <div className="no-print bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
          <span className="text-sm font-semibold">
            ตัวอย่างเอกสารใบลา ({leave.leaveId}) — กดปุ่มพิมพ์แล้วเลือก &quot;บันทึกเป็น PDF&quot;
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ / บันทึก PDF
            </button>
            <button
              onClick={onClose}
              className="bg-slate-700 hover:bg-slate-600 p-2 rounded-lg transition"
              title="ปิดหน้าต่าง"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* พื้นที่เอกสาร A4 */}
        <div id="printable-area" className="p-8 sm:p-12 bg-white text-black text-[15px] leading-relaxed">
          <div className="text-right text-xs text-slate-600 mb-2">
            เลขที่อ้างอิงระบบ: {leave.leaveId}
          </div>

          <h1 className="text-center text-xl font-bold mb-6">
            ใบลาข้าราชการตำรวจ (แบบอิเล็กทรอนิกส์)
          </h1>

          <div className="flex justify-end mb-6">
            <div className="w-72 space-y-1">
              <p>เขียนที่ สถานีตำรวจภูธรกระทุ่มแบน</p>
              <p>วันที่ยื่นใบลา {leave.createdAt || formatThaiDate(new Date().toISOString())}</p>
            </div>
          </div>

          <div className="space-y-2 mb-6">
            <p>
              <b>เรื่อง</b> ขอ{leave.leaveType}
            </p>
            <p>
              <b>เรียน</b> ผู้กำกับการสถานีตำรวจภูธรกระทุ่มแบน
            </p>
          </div>

          <div className="space-y-3 indent-10 text-justify">
            <p>
              ข้าพเจ้า <b>{leave.rank}{leave.fullName}</b> เลขประจำตัวประชาชน <b>{leave.cid}</b>{' '}
              สังกัด <b>{leave.department}</b> สถานีตำรวจภูธรกระทุ่มแบน
            </p>
            <p>
              มีความประสงค์ขออนุญาต <b>{leave.leaveType}</b> เนื่องจาก <b>{leave.reason}</b>{' '}
              ตั้งแต่วันที่ <b>{formatThaiDate(leave.startDate)}</b> ถึงวันที่{' '}
              <b>{formatThaiDate(leave.endDate)}</b> มีกำหนด <b>{leave.days}</b> วันทำการ
            </p>
            <p>
              ในระหว่างลาสามารถติดต่อข้าพเจ้าได้ตามข้อมูลที่แจ้งไว้ในระบบกำลังพล สถานีตำรวจภูธรกระทุ่มแบน
            </p>
          </div>

          {/* ส่วนลงนาม */}
          <div className="grid grid-cols-2 gap-8 mt-12">
            <div className="text-center space-y-2">
              <p>ขอแสดงความนับถือ</p>
              <div className="h-12" />
              <p>(ลงชื่อ) ...................................................... ผู้ขอลา</p>
              <p>({leave.rank}{leave.fullName})</p>
              <p>สังกัด {leave.department}</p>
            </div>

            <div className="border border-slate-400 rounded-lg p-4 space-y-2 text-sm">
              <p className="font-bold underline">ความเห็นผู้บังคับบัญชา / คำสั่ง</p>
              <p>
                สถานะการพิจารณา: <b>{leave.status}</b>
              </p>
              <div className="h-10" />
              <p className="text-center">(ลงชื่อ) ......................................................</p>
              <p className="text-center">
                ({leave.approvedBy && leave.approvedBy !== '-' ? leave.approvedBy : '......................................................'})
              </p>
              <p className="text-center text-xs">ผู้บังคับบัญชา / ผู้มีอำนาจอนุญาต</p>
            </div>
          </div>

          <div className="mt-12 pt-4 border-t border-slate-300 text-[11px] text-slate-500 flex justify-between">
            <span>ระบบบริหารจัดการกำลังพล สถานีตำรวจภูธรกระทุ่มแบน</span>
            <span>พิมพ์เมื่อ: {new Date().toLocaleString('th-TH')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}