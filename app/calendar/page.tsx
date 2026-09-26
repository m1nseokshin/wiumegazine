import type { Metadata } from 'next';
import CalendarView from '@/components/Calendar';

export const metadata: Metadata = { title: '입시캘린더' };

export default function CalendarPage() {
  return <CalendarView />;
}
