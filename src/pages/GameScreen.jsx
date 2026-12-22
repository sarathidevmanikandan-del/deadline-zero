import DecisionPanel from '../components/DecisionPanel';
import EventPanel from '../components/EventPanel';
import FeedbackToast from '../components/FeedbackToast';
import HudBar from '../components/HudBar';
import TaskPanel from '../components/TaskPanel';
import { GAME_STAGES, TOTAL_DAY_MINUTES } from '../game/constants';

export default function GameScreen({
  gameState,
  actions,
  onRestart,
  onOpenSettings,
  onGoHome,
}) {
  const dayProgressPct = Math.min(
    100,
    Math.round((gameState.virtualMinutes / TOTAL_DAY_MINUTES) * 100)
  );

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-5">
      <HudBar
        gameState={gameState}
        onTogglePause={actions.togglePause}
        onRestart={onRestart}
        onOpenSettings={onOpenSettings}
        onGoHome={onGoHome}
      />

      {/* Stage Progression Bar & Live Feedback */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="glass-panel flex flex-1 flex-col gap-2 rounded-2xl px-4 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {GAME_STAGES.map((stage) => {
                const isCurrent = gameState.currentLevel === stage.level;
                const isPassed = gameState.currentLevel > stage.level;
                return (
                  <span
                    key={stage.level}
                    className={`rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-semibold transition ${
                      isCurrent
                        ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : isPassed
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-slate-900/70 text-slate-500'
                    }`}
                  >
                    {stage.level}. {stage.name}
                  </span>
                );
              })}
            </div>
            <span className="font-mono-tech text-[11px] text-slate-400">
              {dayProgressPct}% DAY
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${dayProgressPct}%` }}
            />
          </div>
        </div>

        <div className="md:max-w-md md:shrink-0">
          <FeedbackToast feedback={gameState.lastFeedback} />
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TaskPanel
            tasks={gameState.tasks}
            activeTaskId={gameState.activeTaskId}
            virtualMinutes={gameState.virtualMinutes}
            energy={gameState.energy}
            onStartTask={actions.startTask}
            onCompleteTask={actions.completeTask}
            onPostponeTask={actions.postponeTask}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <DecisionPanel
            gameState={gameState}
            onWorkOnTask={actions.workOnActiveTask}
            onTakeBreak={actions.takeBreak}
            onReprioritize={actions.reprioritizeTasks}
            onHandleDistractions={actions.handleDistractions}
          />

          <EventPanel
            events={gameState.events}
            onHandleDistractions={actions.handleDistractions}
          />
        </div>
      </main>
    </div>
  );
}
