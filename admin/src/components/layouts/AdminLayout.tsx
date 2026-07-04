import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

/** RTL: Sidebar أولاً في DOM = يمين الشاشة، المحتوى يساراً */
export const AdminLayout: React.FC = () => (
  <div className="flex min-h-screen">
    <Sidebar />
    <div className="flex min-w-0 flex-1 flex-col bg-content-bg">
      <Header />
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  </div>
);
