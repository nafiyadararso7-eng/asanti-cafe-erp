import { Routes, Route, Navigate } from 'react-router-dom';
import { ShellPlaceholder } from './ShellPlaceholder';

/**
 * App routes. Phase 0 ships a single placeholder shell; module routes
 * (auth, pos, inventory, …) are mounted here as each phase lands per the
 * module folders in PLan.MD §3.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ShellPlaceholder />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
