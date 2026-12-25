import React, { useState } from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import Sidebar from './components/layout/Sidebar';
import MobileNav from './components/layout/MobileNav';
import TopBar from './components/layout/TopBar';
import ToastContainer from './components/ui/ToastContainer';
import GuestFormModal from './components/guests/GuestFormModal';

import DashboardModule from './modules/DashboardModule';
import GuestsModule from './modules/GuestsModule';
import InvitationsModule from './modules/InvitationsModule';
import EventsModule from './modules/EventsModule';
import CateringModule from './modules/CateringModule';
import BudgetModule from './modules/BudgetModule';
import VendorsModule from './modules/VendorsModule';
import ChecklistModule from './modules/ChecklistModule';
import ShoppingModule from './modules/ShoppingModule';
import ReportsModule from './modules/ReportsModule';
import BackupModule from './modules/BackupModule';

function WeddingSuiteApp() {
  const { activeTab } = useWedding();
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);

  const openAddGuest = () => {
    setEditingGuest(null);
    setGuestModalOpen(true);
  };

  const openEditGuest = (guest) => {
    setEditingGuest(guest);
    setGuestModalOpen(true);
  };

  const renderModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardModule onAddGuest={openAddGuest} />;
      case 'guests':
        return <GuestsModule onAddGuest={openAddGuest} onEditGuest={openEditGuest} />;
      case 'invitations':
        return <InvitationsModule />;
      case 'events':
        return <EventsModule onEditGuest={openEditGuest} />;
      case 'catering':
        return <CateringModule />;
      case 'budget':
        return <BudgetModule />;
      case 'vendors':
        return <VendorsModule />;
      case 'checklist':
        return <ChecklistModule />;
      case 'shopping':
        return <ShoppingModule />;
      case 'reports':
        return <ReportsModule />;
      case 'backup':
        return <BackupModule />;
      default:
        return <DashboardModule onAddGuest={openAddGuest} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-transparent text-[#23211E]">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onQuickAddGuest={openAddGuest} />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10">
          {renderModule()}
        </main>
      </div>

      <MobileNav />

      <GuestFormModal
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        editingGuest={editingGuest}
        onEditExisting={(existing) => setEditingGuest(existing)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <WeddingProvider>
      <WeddingSuiteApp />
    </WeddingProvider>
  );
}
