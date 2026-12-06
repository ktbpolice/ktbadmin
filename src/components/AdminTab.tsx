'use client';

import { useState, useEffect, useCallback } from 'react';
import { Users, CheckSquare, UserPlus, RotateCcw, Search, Printer, FileText } from 'lucide-react';
import Swal from 'sweetalert2';
import { callGasApi, LeaveRecord, UserProfile } from '@/lib/api';
import PrintLeaveModal from './PrintLeaveModal';
import PrintPersonnelModal from './PrintPersonnelModal';

export default function AdminTab({ adminUser }: { adminUser: UserProfile }) {
  const [personnel, setPersonnel] = useState<UserProfile[]>([]);
  const [allLeaves, setAllLeaves] = useState<LeaveRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPrintLeave, setSelectedPrintLeave] = useState<LeaveRecord | null>(null);
  const [showPersonnelReport, setShowPersonnelReport] = useState(false);

  const [newUser, setNewUser] = useState({
    cid: '',
    rank: 'ส.ต.ต.',
    firstName: '',
    lastName: '',
    position: 'ผบ.หมู่(ป.)',
    department: 'งานป้องกันปราบปราม',
    phone: '',
    role: 'USER',
    leaveQuota: 10,
  });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, lRes] = await Promise.all([
        callGasApi({ action: 'getAllPersonnel' }),
        callGasApi({ action: 'getLeaves', role: 'ADMIN' }),
      ]);
      if (pRes.status === 'success') setPersonnel(pRes.personnel || []);
      if (lRes.status === 'success') setAllLeaves(lRes.leaves || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAddPersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUser.cid.length !== 13) {
      Swal.fire('ผิดพลาด', 'เลขบัตรประชาชนต้องมี 13 หลัก', 'warning');
      return;
    }
    const res = await callGasApi({ action: 'adminSavePersonnel', ...newUser });
    if (res.status === 'success') {
      Swal.fire('สำเร็จ', res.message, 'success');
      setNewUser({ ...newUser, cid: '', firstName: '', lastName: '', phone: '' });
      loadAdminData();
    }
  };

  const handleResetPin = async (person: UserProfile) => {
    const confirm = await Swal.fire({
      title: `รีเซ็ต PIN ของ ${person.rank}${person.firstName}?`,
      text: 'รหัส PIN จะกลับไปเป็นเลข 4 ตัวท้ายของบัตรประชาชน',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันรีเซ็ต',
      cancelButtonText: 'ยกเลิก',
    });

    if (confirm.isConfirmed) {
      await callGasApi({ action: 'adminSavePersonnel', ...person, resetPin: true });
      Swal.fire('รีเซ็ตสำเร็จ', 'รหัส PIN กลับเป็น 4 ตัวท้ายบัตรประชาชนแล้ว', 'success');
      loadAdminData();
    }
  };

  const handleApproveLeave = async (leaveId: string, status: 'อนุมัติ' | 'ไม่อนุมัติ') => {
    await callGasApi({
      action: 'approveLeave',
      leaveId,
      status,
      approvedBy: `${adminUser.rank}${adminUser.firstName} ${adminUser.lastName}`,
    });
    Swal.fire('บันทึกแล้ว', `อัปเดตสถานะใบลาเป็น "${status}" เรียบร้อย`, 'success');
    loadAdminData();
  };

  const filteredPersonnel = personnel.filter((p) =>
    `${p.rank}${p.firstName} ${p.lastName} ${p.cid} ${p.department}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="space-y-8">
        {/* ส่วนที่ 1: อนุมัติใบลา */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <CheckSquare className="w-5 h-5 text-red-800" />
            รายการยื่นใบลาของกำลังพลทั้งหมด ({allLeaves.length} รายการ)
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-700 text-xs uppercase">
                <tr>
                  <th className="p-3">ยศ-ชื่อ</th>
                  <th className="p-3">สายงาน</th>
                  <th className="p-3">ประเภทการลา</th>
                  <th className="p-3">ช่วงวันที่</th>
                  <th className="p-3">จำนวน</th>
                  <th className="p-3">สถานะ</th>
                  <th className="p-3 text-right">การพิจารณา / พิมพ์</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400">
                      {loading ? 'กำลังโหลดข้อมูล...' : 'ไม่มีรายการยื่นใบลา'}
                    </td>
                  </tr>
                ) : (
                  allLeaves.map((lv) => (
                    <tr key={lv.leaveId} className="hover:bg-slate-50">
                      <td className="p-3 font-medium">
                        {lv.rank}
                        {lv.fullName}
                      </td>
                      <td className="p-3 text-xs">{lv.department}</td>
                      <td className="p-3">{lv.leaveType}</td>
                      <td className="p-3 text-xs">
                        {lv.startDate} ถึง {lv.endDate}
                      </td>
                      <td className="p-3">{lv.days} วัน</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            lv.status === 'อนุมัติ'
                              ? 'bg-emerald-100 text-emerald-800'
                              : lv.status === 'ไม่อนุมัติ'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {lv.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                        {lv.status === 'รออนุมัติ' && (
                          <>
                            <button
                              onClick={() => handleApproveLeave(lv.leaveId, 'อนุมัติ')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-xs"
                            >
                              อนุมัติ
                            </button>
                            <button
                              onClick={() => handleApproveLeave(lv.leaveId, 'ไม่อนุมัติ')}
                              className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-xs"
                            >
                              ไม่อนุมัติ
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedPrintLeave(lv)}
                          className="bg-slate-800 hover:bg-slate-700 text-white px-2.5 py-1 rounded text-xs inline-flex items-center gap-1"
                          title="พิมพ์ใบลาเป็น PDF"
                        >
                          <Printer className="w-3 h-3" /> PDF
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ส่วนที่ 2: เพิ่มกำลังพลใหม่ */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-red-800" />
            เพิ่มรายชื่อกำลังพลใหม่ (PIN เริ่มต้น = 4 ตัวท้ายบัตร ปชช.)
          </h2>

          <form onSubmit={handleAddPersonnel} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              placeholder="เลขบัตร ปชช. 13 หลัก"
              maxLength={13}
              required
              value={newUser.cid}
              onChange={(e) => setNewUser({ ...newUser, cid: e.target.value.replace(/\D/g, '') })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="ยศ (เช่น ด.ต.)"
              required
              value={newUser.rank}
              onChange={(e) => setNewUser({ ...newUser, rank: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="ชื่อ"
              required
              value={newUser.firstName}
              onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="นามสกุล"
              required
              value={newUser.lastName}
              onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="ตำแหน่ง"
              required
              value={newUser.position}
              onChange={(e) => setNewUser({ ...newUser, position: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <select
              value={newUser.department}
              onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl bg-white text-sm"
            >
              <option value="งานอำนวยการ">งานอำนวยการ</option>
              <option value="งานป้องกันปราบปราม">งานป้องกันปราบปราม</option>
              <option value="งานสืบสวน">งานสืบสวน</option>
              <option value="งานสอบสวน">งานสอบสวน</option>
              <option value="งานจราจร">งานจราจร</option>
              <option value="งานเทคโนโลยี">งานเทคโนโลยี</option>
            </select>
            <input
              placeholder="เบอร์โทร"
              required
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="p-2.5 border border-slate-300 rounded-xl bg-white text-sm"
            >
              <option value="USER">สิทธิ์: กำลังพลทั่วไป (USER)</option>
              <option value="ADMIN">สิทธิ์: ผู้ดูแลระบบ (ADMIN)</option>
            </select>

            <button
              type="submit"
              className="sm:col-span-4 bg-red-900 hover:bg-red-800 text-white font-semibold rounded-xl py-2.5 text-sm transition"
            >
              + บันทึกข้อมูลกำลังพลใหม่เข้าสู่ระบบ
            </button>
          </form>
        </div>

        {/* ส่วนที่ 3: รายชื่อกำลังพลทั้งหมด */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-red-800" />
              ฐานข้อมูลกำลังพล สภ.กระทุ่มแบน ({personnel.length} นาย)
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="ค้นหายศ, ชื่อ, สายงาน..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <button
                onClick={() => setShowPersonnelReport(true)}
                className="bg-red-900 hover:bg-red-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 transition"
              >
                <FileText className="w-4 h-4" />
                พิมพ์รายงานกำลังพล (PDF)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-xs uppercase">
                <tr>
                  <th className="p-3">ยศ-ชื่อ-สกุล</th>
                  <th className="p-3">ตำแหน่ง / สายงาน</th>
                  <th className="p-3">เบอร์โทร</th>
                  <th className="p-3">สถานะ PIN</th>
                  <th className="p-3">สิทธิ์</th>
                  <th className="p-3 text-right">จัดการ PIN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredPersonnel.map((p) => (
                  <tr key={p.cid} className="hover:bg-slate-50">
                    <td className="p-3 font-medium">
                      {p.rank}
                      {p.firstName} {p.lastName}
                    </td>
                    <td className="p-3 text-xs">
                      {p.position} ({p.department})
                    </td>
                    <td className="p-3 text-xs">{p.phone}</td>
                    <td className="p-3">
                      {p.isDefaultPin ? (
                        <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">
                          ยังใช้ PIN เดิม
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
                          เปลี่ยน PIN แล้ว
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-xs font-bold">{p.role}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleResetPin(p)}
                        className="text-xs bg-slate-200 hover:bg-slate-300 px-2.5 py-1 rounded inline-flex items-center gap-1 transition"
                      >
                        <RotateCcw className="w-3 h-3" /> รีเซ็ต PIN
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal พิมพ์ใบลา (แอดมิน) */}
      <PrintLeaveModal leave={selectedPrintLeave} onClose={() => setSelectedPrintLeave(null)} />

      {/* Modal พิมพ์รายงานสรุปกำลังพล */}
      <PrintPersonnelModal
        isOpen={showPersonnelReport}
        personnel={filteredPersonnel}
        onClose={() => setShowPersonnelReport(false)}
      />
    </>
  );
}