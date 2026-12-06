const GAS_URL = process.env.NEXT_PUBLIC_GAS_API_URL || '';

export interface UserProfile {
  rowIndex?: number;
  id: number | string;
  cid: string;
  rank: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  phone: string;
  isDefaultPin: boolean;
  role: 'ADMIN' | 'USER' | string;
  leaveQuota: number;
}

export interface LeaveRecord {
  leaveId: string;
  cid: string;
  fullName: string;
  rank: string;
  department: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'รออนุมัติ' | 'อนุมัติ' | 'ไม่อนุมัติ' | string;
  createdAt: string;
  approvedBy: string;
}

export async function callGasApi<T = any>(payload: Record<string, any>): Promise<T> {
  if (!GAS_URL) {
    throw new Error('ยังไม่ได้ตั้งค่า NEXT_PUBLIC_GAS_API_URL ในไฟล์ .env.local');
  }

  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`HTTP Error: ${res.status}`);
  }

  return res.json();
}