import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Today } from '@/screens/Today';
import { History } from '@/screens/History';
import { Stats } from '@/screens/Stats';
import { Nutrition } from '@/screens/Nutrition';
import { Friends } from '@/screens/Friends';
import { Coach } from '@/screens/Coach';
import { Profile } from '@/screens/Profile';
import { Guide } from '@/screens/Guide';
import { Settings } from '@/screens/Settings';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Today />} />
        <Route path="history" element={<History />} />
        <Route path="stats" element={<Stats />} />
        <Route path="nutrition" element={<Nutrition />} />
        <Route path="friends" element={<Friends />} />
        <Route path="coach" element={<Coach />} />
        <Route path="profile" element={<Profile />} />
        <Route path="guide" element={<Guide />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
