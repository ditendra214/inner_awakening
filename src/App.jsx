import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { navigationManager } from './services/navigationManager';

import { GameLobbyView } from './views/GameLobbyView';
import { RankView } from './views/RankView';
import { RankGoalsPage } from './views/RankGoalsPage';
import { InventoryPage } from './views/InventoryPage';
import { ArtifactGearPage } from './views/ArtifactGearPage';
import { UpgradeArtifactPage } from './views/UpgradeArtifactPage';
import { RankArenaPage } from './views/RankArenaPage';
import { VaultPage } from './views/VaultPage';
import { LuckySpinsPage } from './views/LuckySpinsPage';
import { PassPage } from './views/PassPage';
import { ResearchPage } from './views/ResearchPage';
import { ProfileView } from './views/ProfileView';
import { PlayView } from './views/PlayView';
import { NotificationsView } from './views/NotificationsView';
import { WorkoutLivePage } from './views/WorkoutLivePage';
import { WinterEventModal } from './views/WinterEventModal';
import { NotificationModal } from './components/NotificationModal';
import { OnboardingModal } from './components/OnboardingModal';

const SubPageWrapper = ({ children }) => (
  <div className="w-full h-full overflow-y-auto bg-[#05070e] p-4">
    <div className="max-w-5xl mx-auto">
      <button
        onClick={() => navigationManager.goBack()}
        className="mb-4 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-amber-300 hover:border-amber-500/60 font-cyber text-xs font-bold uppercase transition-colors"
      >
        ← BACK TO LOBBY
      </button>
      {children}
    </div>
  </div>
);

const GameClientViewport = () => {
  const [currentPage, setCurrentPage] = useState(() => {
    const task = new URLSearchParams(window.location.search).get('task');
    if (task) {
      navigationManager.openPage('workout-live', { task: task.toUpperCase() });
      return 'workout-live';
    }
    return navigationManager.getCurrentPage() || 'lobby';
  });
  const [canGoBack, setCanGoBack] = useState(navigationManager.canGoBack());
  const { profile, setProfile } = useGame();
  const [forceShowOnboarding, setForceShowOnboarding] = useState(false);

  // Subscribe to NavigationManager changes
  useEffect(() => {
    const unsubscribe = navigationManager.subscribe(({ page, canBack }) => {
      setCurrentPage(page);
      setCanGoBack(canBack);
    });
    return unsubscribe;
  }, []);

  const handleOpenOnboarding = () => {
    setProfile(prev => ({ ...prev, completedOnboarding: false }));
    setForceShowOnboarding(true);
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#03060f] text-slate-100 flex flex-col font-sans select-none relative">
      
      {/* Active Screen Router */}
      <main className="w-full h-full flex-1 relative overflow-hidden">
        {currentPage === 'lobby' && (
          <GameLobbyView />
        )}

        {currentPage === 'workout-live' && (
          <WorkoutLivePage />
        )}

        {currentPage === 'rank' && (
          <RankView />
        )}

        {currentPage === 'rank-goals' && (
          <RankGoalsPage />
        )}

        {currentPage === 'inventory' && (
          <InventoryPage />
        )}

        {currentPage === 'artifacts' && (
          <ArtifactGearPage />
        )}

        {currentPage === 'upgrade' && (
          <UpgradeArtifactPage />
        )}

        {currentPage === 'arena' && (
          <RankArenaPage />
        )}

        {currentPage === 'vault' && (
          <VaultPage />
        )}

        {currentPage === 'lucky-spins' && (
          <LuckySpinsPage />
        )}

        {currentPage === 'pass' && (
          <PassPage />
        )}

        {currentPage === 'research' && (
          <ResearchPage />
        )}

        {currentPage === 'missions' && (
          <PlayView />
        )}

        {currentPage === 'events' && (
          <WinterEventModal onClose={() => navigationManager.goBack()} />
        )}

        {currentPage === 'notifications' && (
          <SubPageWrapper>
            <NotificationsView setActiveTab={() => navigationManager.goBack()} />
          </SubPageWrapper>
        )}

        {currentPage === 'profile' && (
          <SubPageWrapper>
            <ProfileView onOpenOnboarding={handleOpenOnboarding} initialSubTab="stats" />
          </SubPageWrapper>
        )}
      </main>

      {/* Global Level-Up Notification Alert */}
      <NotificationModal />

      {/* Onboarding Health Assessment Modal if first time */}
      {(!profile.completedOnboarding || forceShowOnboarding) && (
        <OnboardingModal />
      )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameClientViewport />
    </GameProvider>
  );
}
