import NavbarNew from './NavbarNew';

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <NavbarNew />
      
      {/* Page content */}
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
