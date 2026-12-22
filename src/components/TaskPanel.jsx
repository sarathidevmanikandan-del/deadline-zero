import { ListChecks } from 'lucide-react';
import { TASK_STATUS } from '../game/constants';
import TaskCard from './TaskCard';

export default function TaskPanel({
  tasks,
  activeTaskId,
  virtualMinutes,
  energy,
  onStartTask,
  onCompleteTask,
  onPostponeTask,
}) {
  const completedCount = tasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
  const pendingCount = tasks.filter(
    (t) => t.status === TASK_STATUS.PENDING || t.status === TASK_STATUS.IN_PROGRESS
  ).length;

  return (
    <section className="glass-panel flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
            <ListChecks className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold tracking-wide text-white sm:text-lg">
              MISSION TASK QUEUE
            </h2>
            <p className="text-xs text-slate-400">
              {pendingCount} active · {completedCount}/{tasks.length} completed
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 max-h-[620px]">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isActive={task.id === activeTaskId}
            virtualMinutes={virtualMinutes}
            energy={energy}
            onStart={onStartTask}
            onComplete={onCompleteTask}
            onPostpone={onPostponeTask}
          />
        ))}
      </div>
    </section>
  );
}
