'use client';

import { Printer, X, FileCheck2 } from 'lucide-react';
import { LeaveRecord } from '@/lib/api';

interface Props {
  leave: LeaveRecord | null;
  onClose: () => void;
}

function formatThaiFullDate(dateStr: string) {
  if (!dateStr) return '........................................';
  const cleaned = dateStr.trim();
  const d = new Date(cleaned);
  if (isNaN(d.getTime())) return cleaned;
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatThaiShortDateTime(dateStr: string) {
  if (!dateStr) {
    return new Date().toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  const datePart = dateStr.split(' ')[0];
  const d = new Date(datePart);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function maskCid(cid: string) {
  const digits = String(cid || '').replace(/\D/g, '');
  if (digits.length !== 13) return cid || '-';
  return `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits.slice(12)}`;
}

export default function PrintLeaveModal({ leave, onClose }: Props) {
  if (!leave) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden my-auto border border-slate-200">
        {/* แถบเครื่องมือด้านบน (ซ่อนตอนพิมพ์) */}
        <div className="no-print bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold">
                บันทึกข้อความใบลาข้าราชการตำรวจ — เลขที่ {leave.leaveId}
              </p>
              <p className="text-[11px] text-slate-300">
                กดปุ่ม &quot;พิมพ์ / บันทึก PDF&quot; แล้วเลือกขนาดกระดาษ A4 และปลายทางเป็น &quot;Save as PDF&quot;
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ / บันทึก PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* พื้นที่บันทึกข้อความราชการขนาด A4 */}
        <div
          id="printable-area"
          className="bg-white text-black px-8 py-8 sm:px-14 sm:py-10 font-['Sarabun','Noto_Sans_Thai',sans-serif] text-[15px] leading-[1.75]"
        >
          {/* หัวบันทึกข้อความราชการ */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="w-24 shrink-0 text-[12px] leading-snug text-slate-700 pt-2">
              <div>เลขที่อ้างอิง</div>
              <div className="font-mono font-semibold text-black break-all">
                {leave.leaveId}
              </div>
            </div>

            <div className="flex-1 text-center">
              <div className="text-[22px] font-bold tracking-wide text-black">
                บันทึกข้อความ
              </div>
            </div>

            <div className="w-24 shrink-0 text-right text-[12px] text-slate-600 pt-2">
              แบบฟอร์ม สภ.
            </div>
          </div>

          {/* ส่วนราชการ */}
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 mb-2">
            <span className="font-bold shrink-0">ส่วนราชการ</span>
            <span className="border-b border-dotted border-slate-600 flex-1 pb-0.5">
              สถานีตำรวจภูธรกระทุ่มแบน จังหวัดสมุทรสาคร ({leave.department || 'ไม่ระบุสายงาน'})
            </span>
          </div>

          {/* ที่ และ วันที่ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div className="flex items-baseline gap-2">
              <span className="font-bold shrink-0">ที่</span>
              <span className="border-b border-dotted border-slate-600 flex-1 pb-0.5">
                ตช 0024.(กทบ)/....................
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold shrink-0">วันที่</span>
              <span className="border-b border-dotted border-slate-600 flex-1 pb-0.5">
                {formatThaiShortDateTime(leave.createdAt)}
              </span>
            </div>
          </div>

          {/* เรื่อง */}
          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-bold shrink-0">เรื่อง</span>
            <span className="font-semibold flex-1">
              ขออนุญาต{leave.leaveType || 'ลา'} ({leave.days} วันทำการ)
            </span>
          </div>

          {/* เรียน */}
          <div className="flex items-baseline gap-2 mb-5">
            <span className="font-bold shrink-0">เรียน</span>
            <span className="flex-1">
              ผู้กำกับการสถานีตำรวจภูธรกระทุ่มแบน
            </span>
          </div>

          <hr className="border-slate-300 mb-5" />

          {/* เนื้อหาบันทึกข้อความ */}
          <div className="space-y-3.5 text-justify">
            <p className="indent-10">
              ข้าพเจ้า <span className="font-semibold">{leave.rank}{leave.fullName}</span>{' '}
              เลขประจำตัวประชาชน <span className="font-semibold">{maskCid(leave.cid)}</span>{' '}
              สังกัด <span className="font-semibold">{leave.department || '-'}</span>{' '}
              สถานีตำรวจภูธรกระทุ่มแบน ตำบลตลาดกระทุ่มแบน อำเภอกระทุ่มแบน จังหวัดสมุทรสาคร
              มีความประสงค์ขออนุญาต <span className="font-bold underline">{leave.leaveType}</span>{' '}
              ตั้งแต่วันที่ <span className="font-semibold">{formatThaiFullDate(leave.startDate)}</span>{' '}
              ถึงวันที่ <span className="font-semibold">{formatThaiFullDate(leave.endDate)}</span>{' '}
              มีกำหนด <span className="font-bold">{leave.days}</span> วันทำการ
            </p>

            <p className="indent-10">
              <span className="font-semibold">เหตุผลและความจำเป็น / สถานที่ติดต่อระหว่างลา:</span>{' '}
              {leave.reason || '-'} ทั้งนี้ ได้มอบหมายภารกิจในความรับผิดชอบให้อยู่ในความดูแลเรียบร้อยแล้ว
              และยินดีปฏิบัติตามระเบียบสำนักงานตำรวจแห่งชาติว่าด้วยการลาของข้าราชการตำรวจทุกประการ
            </p>

            <p className="indent-10">
              จึงเรียนมาเพื่อโปรดพิจารณาอนุญาต
            </p>
          </div>

          {/* ลงนามผู้เสนอ / ผู้ขอลา */}
          <div className="mt-8 flex justify-end">
            <div className="w-full sm:w-80 text-center space-y-1">
              <p>ขอแสดงความนับถือ</p>
              <div className="h-11" />
              <p>(ลงชื่อ) ............................................................</p>
              <p className="font-semibold">({leave.rank}{leave.fullName})</p>
              <p className="text-[13px] text-slate-800">
                สังกัด {leave.department || 'สถานีตำรวจภูธรกระทุ่มแบน'}
              </p>
            </div>
          </div>

          {/* ส่วนความเห็นผู้บังคับบัญชาและคำสั่ง */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* ช่องความเห็นผู้บังคับบัญชาชั้นต้น */}
            <div className="border border-slate-700 rounded-md p-3.5 flex flex-col justify-between min-h-[195px]">
              <div>
                <p className="font-bold text-[13.5px] underline mb-1.5">
                  ความเห็นผู้บังคับบัญชาชั้นต้น
                </p>
                <p className="text-[13px] leading-relaxed text-slate-800">
                  พิจารณาแล้วเห็นควรอนุญาตตามระเบียบ และไม่กระทบต่อภารกิจหลักของหน่วย
                </p>
              </div>

              <div className="text-center text-[13px] pt-6 space-y-0.5">
                <p>(ลงชื่อ) ..................................................</p>
                <p>(..........................................................)</p>
                <p className="text-[12px] text-slate-700">
                  สว. / รอง ผกก. ผู้ควบคุมสายงาน
                </p>
              </div>
            </div>

            {/* ช่องคำสั่งผู้มีอำนาจพิจารณา */}
            <div className="border border-slate-700 rounded-md p-3.5 flex flex-col justify-between min-h-[195px]">
              <div>
                <p className="font-bold text-[13.5px] underline mb-1.5">
                  คำสั่งผู้มีอำนาจพิจารณาอนุญาต
                </p>
                <div className="text-[13px] space-y-1">
                  <p>
                    ผลการพิจารณาในระบบ:{' '}
                    <span className="font-bold px-2 py-0.5 border border-slate-800 rounded text-[12.5px]">
                      {leave.status || 'รออนุมัติ'}
                    </span>
                  </p>
                  <p className="text-[12.5px] text-slate-800">
                    ผู้บันทึกผล/พิจารณา: {leave.approvedBy && leave.approvedBy !== '-' ? leave.approvedBy : 'รอการพิจารณา'}
                  </p>
                </div>
              </div>

              <div className="text-center text-[13px] pt-6 space-y-0.5">
                <p>(ลงชื่อ) ..................................................</p>
                <p className="font-medium">
                  ({leave.approvedBy && leave.approvedBy !== '-' ? leave.approvedBy : 'พ.ต.อ.พศพงศ์ มณฑา'})
                </p>
                <p className="text-[12px] text-slate-700">
                  ผกก.สภ.กระทุ่มแบน / ผู้มีอำนาจอนุญาต
                </p>
              </div>
            </div>
          </div>

          {/* หมายเหตุท้ายเอกสาร */}
          <div className="mt-6 pt-3 border-t border-slate-300 flex flex-col sm:flex-row justify-between gap-1 text-[11px] text-slate-600">
            <span>
              เอกสารออกโดยระบบบริหารจัดการกำลังพล สถานีตำรวจภูธรกระทุ่มแบน (อ้างอิงเลขที่ {leave.leaveId})
            </span>
            <span>
              พิมพ์เมื่อ: {new Date().toLocaleString('th-TH')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}