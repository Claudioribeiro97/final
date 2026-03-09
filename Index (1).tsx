import { useWarpathContext } from "@/hooks/useWarpath";
import { RANKS, ACHIEVEMENTS } from "@/lib/warpath-store";
import { Navigate } from "react-router-dom";
import { Onboarding } from "@/components/warpath/Onboarding";
import { OnboardingTutorial } from "@/components/warpath/OnboardingTutorial";
import { RankUpCeremony } from "@/components/warpath/RankUpCeremony";
import { MorningBrief } from "@/components/warpath/MorningBrief";
import { Sidebar } from "@/components/warpath/Sidebar";
import { DashboardView } from "@/components/warpath/DashboardView";
import { TodayView } from "@/components/warpath/TodayView";
import { HabitsView } from "@/components/warpath/HabitsView";
import { MobileNav } from "@/components/warpath/MobileNav";
import { HabitTemplates } from "@/components/warpath/HabitTemplates";
import { StacksView, JournalView, BodyTracker, ProgressView, ChallengesView, SlipLogView, AchievementsView, WeeklyPlanView } from "@/components/warpath/ExtraViews";
import { AnalyticsView } from "@/components/warpath/AnalyticsView";
import { RitualBuilder } from "@/components/warpath/RitualBuilder";
import { LeaderboardView } from "@/components/warpath/LeaderboardView";
import { SlipModal, AIModal, GoalModal, AchievePopup, MilestonePopup, FocusMode, BattleCardModal } from "@/components/warpath/Modals";
import { AnimatePresence, motion } from "framer-motion";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

const Index = () => {
  const ctx = useWarpathContext();
  const {
    S, session, authLoading, view, setView, toastMsg, xpAnim, morning, morningText, morningLoading,
    openModal, setOpenModal, aiText, aiLoading, weeklyLoading,
    achievePopup, setAchievePopup, milestonePopup, setMilestonePopup,
    focusMode, setFocusMode, showTemplates, setShowTemplates,
    showTutorial, setShowTutorial, rankUpData, setRankUpData,
    today, todayData, rank, nextRank, rankPct, todayXP, maxXP, streakBroken,
    mutate, toggleGood, toggleBad, updatePrompt, savePerfectDayNotes,
    useFreeze, activateComeback, runAI, runWeekly, runAIRecommendations,
    dismissMorning, handleSignOut, exportData, loadMorningBrief, toast_,
  } = ctx;

  // ── AUTH GATE ──
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#040404" }}>
        <div className="text-muted-foreground text-sm animate-pulse">Loading...</div>
      </div>
    );
  }
  if (!session) {
    return <Navigate to="/" replace />;
  }

  // ── ONBOARDING ──
  if (!S.onboarded) {
    return (
      <Onboarding onDone={(name, why, goal, sw, tw, bf) => {
        mutate(s => ({ ...s, name, onboarded: true, whyList: why, goal90: goal, startWeight: sw, targetWeight: tw, targetBodyFat: bf }));
        setShowTutorial(true);
      }} />
    );
  }

  // ── TUTORIAL ──
  if (showTutorial) {
    return <OnboardingTutorial name={S.name} onComplete={() => setShowTutorial(false)} />;
  }

  // ── MORNING BRIEF ──
  if (morning) {
    return (
      <MorningBrief
        name={S.name} streak={S.streak} xp={S.totalXP} rank={rank}
        goal={S.goal90} habitCount={S.goodHabits.length}
        aiText={morningText} loading={morningLoading} onDismiss={dismissMorning}
      />
    );
  }

  // ── FOCUS MODE ──
  if (focusMode) {
    return (
      <FocusMode
        S={S} todayData={todayData} todayXP={todayXP} maxXP={maxXP}
        toggleGood={toggleGood} toggleBad={toggleBad} rank={rank}
        onExit={() => setFocusMode(false)}
      />
    );
  }

  const viewContent = () => {
    switch (view) {
      case "dashboard":
        return (
          <DashboardView
            S={S} rank={rank} nextRank={nextRank} rankPct={rankPct}
            todayData={todayData} todayXP={todayXP} maxXP={maxXP}
            setView={setView} today={today} useFreeze={useFreeze}
            runWeekly={runWeekly} weeklyLoading={weeklyLoading}
            openGoal={() => setOpenModal("goal")}
            activateComeback={activateComeback}
            runAIRecommendations={runAIRecommendations}
            streakBroken={streakBroken}
            openBattleCard={() => setOpenModal("battlecard")}
          />
        );
      case "today":
        return (
          <TodayView
            S={S} todayData={todayData} todayXP={todayXP} maxXP={maxXP}
            toggleGood={toggleGood} toggleBad={toggleBad} updatePrompt={updatePrompt}
            openSlip={() => setOpenModal("slip")} runAI={runAI}
            savePerfectDayNotes={savePerfectDayNotes}
          />
        );
      case "habits": return <HabitsView S={S} mutate={mutate} toast_={toast_} />;
      case "rituals": return <RitualBuilder S={S} mutate={mutate} toast_={toast_} todayData={todayData} toggleGood={toggleGood} />;
      case "stacks": return <StacksView S={S} mutate={mutate} toast_={toast_} todayData={todayData} />;
      case "analytics": return <AnalyticsView S={S} />;
      case "leaderboard": return <LeaderboardView S={S} session={session} />;
      case "journal": return <JournalView S={S} mutate={mutate} toast_={toast_} />;
      case "body": return <BodyTracker S={S} mutate={mutate} toast_={toast_} />;
      case "progress": return <ProgressView S={S} />;
      case "achievements": return <AchievementsView S={S} />;
      case "planning": return <WeeklyPlanView S={S} mutate={mutate} toast_={toast_} />;
      case "challenges": return <ChallengesView S={S} mutate={mutate} toast_={toast_} />;
      case "slips": return <SlipLogView S={S} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Rank-up ceremony */}
      {rankUpData && (
        <RankUpCeremony
          oldRank={rankUpData.oldRank}
          newRank={rankUpData.newRank}
          onComplete={() => setRankUpData(null)}
        />
      )}

      {achievePopup && <AchievePopup achieve={achievePopup} onDone={() => setAchievePopup(null)} />}
      {milestonePopup && !achievePopup && <MilestonePopup milestone={milestonePopup} onDone={() => setMilestonePopup(null)} />}

      {xpAnim && (
        <div className="xpf" style={{ color: xpAnim.d > 0 ? "#4ade80" : "#ef4444" }}>
          {xpAnim.d > 0 ? "+" : ""}{xpAnim.d} XP
        </div>
      )}

      {toastMsg && (
        <div
          className="toast-wp"
          style={{
            background: toastMsg.type === "win" || toastMsg.type === "xp" ? "#020a04" : toastMsg.type === "slip" ? "#0a0202" : "#111",
            borderColor: toastMsg.type === "win" || toastMsg.type === "xp" ? "#4ade80" : toastMsg.type === "slip" ? "#dc2626" : "#27272a",
            color: toastMsg.type === "win" || toastMsg.type === "xp" ? "#4ade80" : toastMsg.type === "slip" ? "#dc2626" : "#d4d4d8",
          }}
        >
          {toastMsg.msg}
        </div>
      )}

      {openModal === "slip" && <SlipModal S={S} todayData={todayData} today={today} mutate={mutate} toast_={toast_} close={() => setOpenModal(null)} />}
      {(openModal === "ai" || openModal === "weekly") && <AIModal text={aiText} loading={aiLoading} title={openModal === "weekly" ? "📊 WEEKLY REPORT" : "⚔️ WARPATH AI"} gold={openModal === "weekly"} close={() => setOpenModal(null)} />}
      {openModal === "goal" && <GoalModal S={S} mutate={mutate} close={() => setOpenModal(null)} />}
      {openModal === "battlecard" && <BattleCardModal S={S} rank={rank} todayXP={todayXP} maxXP={maxXP} close={() => setOpenModal(null)} />}
      {showTemplates && <HabitTemplates mutate={mutate} toast_={toast_} close={() => setShowTemplates(false)} />}

      <Sidebar
        S={S} view={view} setView={setView} rank={rank}
        openSlip={() => setOpenModal("slip")}
        openMorning={() => { ctx.loadMorningBrief(); }}
        useFreeze={useFreeze} setFocusMode={setFocusMode}
        exportData={exportData} mutate={mutate} toast_={toast_}
        openTemplates={() => setShowTemplates(true)}
      />

      <div className="main" style={{ marginLeft: 200, flex: 1, padding: 24, display: "flex", flexDirection: "column", gap: 14, maxWidth: 900 }}>
        {session && (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button onClick={handleSignOut} style={{ background: "none", border: "1px solid #1c1c1f", borderRadius: 4, color: "#3f3f46", fontSize: 10, padding: "4px 10px", cursor: "pointer" }}>
              Sign Out
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={view} variants={pageVariants} initial="initial" animate="animate" exit="exit">
            {viewContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      <MobileNav view={view} setView={setView} openSlip={() => setOpenModal("slip")} />
    </div>
  );
};

export default Index;
