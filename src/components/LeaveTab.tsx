'use client';

import { useState, useEffect, useCallback } from 'react';
import { Calendar, FilePlus2, Clock, CheckCircle2, XCircle, RefreshCw, Printer } from 'lucide-react';
import Swal from 'sweetalert2';
import { callGasApi, LeaveRecord, UserProfile } from '@/lib/api';
import PrintLeaveModal from './PrintLeaveModal';

const POLICE_LEAVE_TYPES = [
  {
    name: 'ลาพักผ่อนประจำปี',
    rule: 'ปีละ 10 วันทำการ สะสมได้ไม่เกิน 20 วันทำการ (รับราชการไม่ถึง 10 ปี) หรือไม่เกิน 30 วันทำการ (รับราชการตั้งแต่ 10 ปีขึ้นไป)',
  },
  {
    name: 'ลาป่วย',
    rule: 'ลาป่วยตั้งแต่ 30 วันขึ้นไป ต้องมีใบรับรองแพทย์แผนปัจจุบันชั้นหนึ่งแนบประกอบใบลา',
  },
  {
    name: 'ลากิจส่วนตัว',
    rule: 'ปีงบประมาณแรกที่เข้ารับราชการลาได้ไม่เกิน 15 วันทำการ ปีต่อไปไม่เกิน 45 วันทำการ',
  },
  {
    name: 'ลาไปช่วยเหลือภริยาที่คลอดบุตร',
    rule: 'ลาได้ครั้งหนึ่งติดต่อกันได้ไม่เกิน 15 วันทำการ โดยต้องยื่นใบลาภายใน 90 วันนับแต่วันที่คลอดบุตร',
  },
  {
    name: 'ลาคลอดบุตร',
    rule: 'ลาได้ครั้งหนึ่งไม่เกิน 90 วัน โดยได้รับเงินเดือนเต็ม (ไม่ต้องมีใบรับรองแพทย์)',
  },
  {
    name: 'ลาอุปสมบท หรือ ลาไปประกอบพิธีฮัจย์',
    rule: 'ต้องยื่นใบลาก่อนวันอุปสมบทหรือวันเดินทางไม่น้อยกว่า 60 วัน',
  },
  {
    name: 'ลาเข้ารับการตรวจเลือก หรือ เข้ารับการเตรียมพล',
    rule: 'รายงานตัวล่วงหน้าไม่น้อยกว่า 48 ชั่วโมง',
  },
];

export default function LeaveTab({ user }: { user: UserProfile }) {
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [leaveType, setLeaveType] = useState(POLICE_LEAVE_TYPES[0].name);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [days, setDays] = useState(1);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedPrintLeave, setSelectedPrintLeave] = useState<LeaveRecord | null>(null);

  const loadLeaves = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await callGasApi({ action: 'getLeaves', cid: user.cid, role: 'USER' });
      if (res.status === 'success') {
        setLeaves(res.leaves || []);
      }
    } finally {
      setLoadingList(false);
    }
  }, [user.cid]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const currentRule = POLICE_LEAVE_TYPES.find((t) => t.name === leaveType)?.rule;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(endDate) < new Date(startDate)) {
      Swal.fire('วันที่ไม่ถูกต้อง', 'วันที่สิ้นสุดการลาต้องไม่น้อยกว่าวันที่เริ่มลา', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await callGasApi({
        action: 'submitLeave',
        cid: user.cid,
        fullName: `${user.firstName} ${user.lastName}`,
        rank: user.rank,
        department: user.department,
        leaveType,
        startDate,
        endDate,
        days,
        reason,
      });

      if (res.status === 'success') {
        Swal.fire('ยื่นใบลาสำเร็จ', `บันทึกใบลาเลขที่ ${res.leaveId} เรียบร้อยแล้ว`, 'success');
        setReason('');
        setStartDate('');
        setEndDate('');
        setDays(1);
        loadLeaves();
      } else {
        Swal.fire('เกิดข้อผิดพลาด', res.message, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ฟอร์มยื่นใบลา */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <FilePlus2 className="w-5 h-5 text-red-800" />
            ยื่นใบลาตามระเบียบราชการตำรวจ
          </h2>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-900 flex justify-between items-center">
            <span>สิทธิวันลาพักผ่อนสะสมคงเหลือ:</span>
            <span className="text-sm font-bold text-blue-950">{user.leaveQuota} วันทำการ</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">ประเภทการลา</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-sm"
              >
                {POLICE_LEAVE_TYPES.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-lg mt-2 leading-relaxed">
                <b>ระเบียบ ตร.:</b> {currentRule}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">ตั้งแต่วันที่</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (!endDate) setEndDate(e.target.value);
                  }}
                  className="w-full p-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">ถึงวันที่</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">จำนวนวันลา (วันทำการ)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">เหตุผลการลา / สถานที่ติดต่อระหว่างลา</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="ระบุเหตุผลและความจำเป็น รวมถึงที่อยู่หรือเบอร์ติดต่อระหว่างลา..."
                className="w-full p-2.5 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-900 hover:bg-red-800 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'กำลังส่งข้อมูล...' : 'ส่งใบลาเสนอผู้บังคับบัญชา'}
            </button>
          </form>
        </div>

        {/* ประวัติการลา */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-red-800" />
              ประวัติการลาของคุณ
            </h2>
            <button
              onClick={loadLeaves}
              className="text-xs text-slate-600 hover:text-red-800 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              รีเฟรช
            </button>
          </div>

          <div className="space-y-3">
            {loadingList ? (
              <p className="text-center text-slate-400 py-10 text-sm">กำลังโหลดข้อมูลการลา...</p>
            ) : leaves.length === 0 ? (
              <p className="text-center text-slate-400 py-10 text-sm">ยังไม่มีประวัติการยื่นใบลา</p>
            ) : (
              leaves.map((lv) => (
                <div
                  key={lv.leaveId}
                  className="p-4 border border-slate-200 rounded-xl flex flex-col sm:flex-row justify-between gap-3 hover:bg-slate-50 transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono bg-slate-200 px-2 py-0.5 rounded">{lv.leaveId}</span>
                      <span className="font-bold text-slate-800">{lv.leaveType}</span>
                      <span className="text-xs text-red-800 font-semibold">({lv.days} วัน)</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      วันที่: <b>{lv.startDate}</b> ถึง <b>{lv.endDate}</b>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">เหตุผล: {lv.reason}</p>
                  </div>

                  <div className="flex sm:flex-col items-end justify-between gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                        lv.status === 'อนุมัติ'
                          ? 'bg-emerald-100 text-emerald-800'
                          : lv.status === 'ไม่อนุมัติ'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {lv.status === 'อนุมัติ' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {lv.status === 'ไม่อนุมัติ' && <XCircle className="w-3.5 h-3.5" />}
                      {lv.status === 'รออนุมัติ' && <Clock className="w-3.5 h-3.5" />}
                      {lv.status}
                    </span>

                    <button
                      onClick={() => setSelectedPrintLeave(lv)}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      พิมพ์ใบลา / PDF
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal พิมพ์ใบลา */}
      <PrintLeaveModal leave={selectedPrintLeave} onClose={() => setSelectedPrintLeave(null)} />
    </>
  );
}