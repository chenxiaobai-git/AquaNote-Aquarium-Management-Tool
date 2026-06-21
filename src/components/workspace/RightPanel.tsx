import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronRight, ChevronLeft, CheckCircle2, Circle, Plus,
  Activity, ListTodo, Trash2, ArrowRight, BookOpen, Search,
  X, Fish, Leaf, Droplets, Wrench, AlertTriangle, ChevronDown, ChevronUp,
} from 'lucide-react';
import { todosStorage, maintenanceStorage, workspaceStorage } from '@/lib/storage';
import type { Todo, MaintenanceTask, Workspace } from '@/types';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { KNOWLEDGE_BASE, searchKnowledge } from '@/lib/knowledgeBase';
import type { KnowledgeBaseEntry } from '@/types';

interface RightPanelProps {
  workspaceId: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const KB_CATEGORY_MAP: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  coral:     { label: '珊瑚',   icon: <BookOpen className="w-3 h-3" />,    color: 'text-pink-400' },
  fish:      { label: '鱼类',   icon: <Fish className="w-3 h-3" />,        color: 'text-primary' },
  plant:     { label: '水草',   icon: <Leaf className="w-3 h-3" />,        color: 'text-success' },
  water:     { label: '水质',   icon: <Droplets className="w-3 h-3" />,    color: 'text-info' },
  equipment: { label: '设备',   icon: <Wrench className="w-3 h-3" />,      color: 'text-warning' },
  disease:   { label: '鱼病',   icon: <AlertTriangle className="w-3 h-3" />, color: 'text-destructive' },
};

export default function RightPanel({ workspaceId, collapsed, onToggleCollapse }: RightPanelProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [pendingTasks, setPendingTasks] = useState<MaintenanceTask[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  // 知识库状态
  const [kbQuery, setKbQuery] = useState('');
  const [kbCategory, setKbCategory] = useState<string | null>(null);
  const [kbExpandedId, setKbExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(() => {
    setTodos(todosStorage.getForWorkspace(workspaceId));
    setWorkspace(workspaceStorage.getById(workspaceId));
    const today = new Date().toISOString().split('T')[0];
    const tasks = maintenanceStorage.getForWorkspace(workspaceId);
    setPendingTasks(
      tasks
        .filter((t) => t.status !== 'completed')
        .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''))
        .slice(0, 5)
        .map((t) => ({
          ...t,
          status: t.due_date && t.due_date < today ? 'overdue' : t.status,
        }))
    );
  }, [workspaceId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAddTodo = () => {
    const content = newTodo.trim();
    if (!content) return;
    todosStorage.insert(workspaceId, content);
    setNewTodo('');
    fetchData();
  };

  const handleToggleTodo = (todo: Todo) => {
    todosStorage.update(todo.id, { completed: !todo.completed });
    fetchData();
  };

  const handleDeleteTodo = (e: React.MouseEvent, todo: Todo) => {
    e.stopPropagation();
    todosStorage.delete(todo.id);
    fetchData();
  };

  const kbResults = useMemo(() => {
    if (!kbQuery && !kbCategory) return KNOWLEDGE_BASE.slice(0, 8);
    return searchKnowledge(kbQuery, kbCategory ?? undefined).slice(0, 10);
  }, [kbQuery, kbCategory]);

  const pendingCount = todos.filter((t) => !t.completed).length;
  const overdueCount = pendingTasks.filter((t) => {
    const today = new Date().toISOString().split('T')[0];
    return t.due_date && t.due_date < today;
  }).length;

  const envScore = workspace?.env_score;
  const hasEnvData = envScore != null;

  if (collapsed) {
    return (
      <aside className="sidebar-transition shrink-0 flex flex-col bg-card border-l border-border" style={{ width: '40px' }}>
        <button
          onClick={onToggleCollapse}
          className="h-12 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title="展开右栏"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      className="sidebar-transition shrink-0 hidden lg:flex flex-col bg-card border-l border-border overflow-hidden h-full"
      style={{ width: '288px' }}
    >
      {/* 顶部 */}
      <div className="h-12 flex items-center border-b border-border px-3 gap-2 shrink-0">
        <span className="text-sm font-semibold text-foreground flex-1">潮汐浮窗</span>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        {/* 概览卡片 */}
        <div className="p-3 border-b border-border">
          <div className="flex items-center gap-1.5 mb-2.5">
            <Activity className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">洋流概览</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-sm p-2.5 border transition-colors ${
              hasEnvData ? 'bg-primary/5 border-primary/20' : 'bg-muted border-border/50'
            }`}>
              {hasEnvData ? (
                <>
                  <div className="text-xl font-mono font-bold text-primary">{envScore!.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">环境评分</div>
                </>
              ) : (
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">暂无数据</span>
                  <button
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('aquanote:open-module', { detail: 'env-check' }));
                    }}
                    className="text-[10px] text-primary hover:underline inline-flex items-center gap-0.5"
                  >
                    前往检测 <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            <div className="bg-muted rounded-sm p-2.5 border border-border/50">
              <div className="text-xl font-mono font-bold text-foreground">{pendingCount}</div>
              <div className="text-xs text-muted-foreground mt-0.5">待办事项</div>
            </div>
            <div className={`rounded-sm p-2.5 border transition-colors ${
              overdueCount > 0 ? 'bg-warning/8 border-warning/25' : 'bg-muted border-border/50'
            }`}>
              <div className={`text-xl font-mono font-bold ${overdueCount > 0 ? 'text-warning' : 'text-foreground'}`}>{overdueCount}</div>
              <div className="text-xs text-muted-foreground mt-0.5">逾期任务</div>
            </div>
            <div className="bg-muted rounded-sm p-2.5 border border-border/50">
              <div className="text-xl font-mono font-bold text-foreground">{pendingTasks.length}</div>
              <div className="text-xs text-muted-foreground mt-0.5">维护任务</div>
            </div>
          </div>
        </div>

        {/* 待办列表 */}
        <div className="p-3 border-b border-border">
          <div className="flex items-center gap-1.5 mb-2.5">
            <ListTodo className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">待办清单</span>
          </div>
          <div className="flex gap-1.5 mb-2">
            <Input
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
              className="px-2 h-7 bg-muted border-border text-foreground text-xs flex-1"
              placeholder="回车快速添加..."
            />
            <button
              onClick={handleAddTodo}
              className="p-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/85 transition-colors shrink-0"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          {todos.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-3 opacity-60">暂无待办事项</p>
          ) : (
            <div className="space-y-0.5 max-h-44 overflow-y-auto">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-center gap-2 p-1.5 rounded hover:bg-muted transition-colors cursor-pointer select-none"
                  onClick={() => handleToggleTodo(todo)}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleTodo(todo); }}
                    className="shrink-0 p-0.5 rounded hover:bg-muted/50"
                    title={todo.completed ? '标记为未完成' : '标记为已完成'}
                  >
                    {todo.completed
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      : <Circle className="w-3.5 h-3.5 text-muted-foreground" />}
                  </button>
                  <span className={`text-xs flex-1 min-w-0 truncate ${todo.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {todo.content}
                  </span>
                  <button
                    onClick={(e) => handleDeleteTodo(e, todo)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-destructive text-muted-foreground transition-all shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 知识库 */}
        <div className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex-1">知识库</span>
          </div>

          {/* 搜索 */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <Input
              value={kbQuery}
              onChange={(e) => setKbQuery(e.target.value)}
              className="pl-6 h-7 bg-muted border-border text-foreground text-xs flex-1"
              placeholder="搜索关键词…"
            />
            {kbQuery && (
              <button onClick={() => setKbQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setKbCategory(null)}
              className={`px-2 py-0.5 text-[10px] rounded border transition-colors ${!kbCategory ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground hover:text-foreground'}`}
            >
              全部
            </button>
            {Object.entries(KB_CATEGORY_MAP).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setKbCategory(kbCategory === key ? null : key)}
                className={`flex items-center gap-0.5 px-2 py-0.5 text-[10px] rounded border transition-colors ${
                  kbCategory === key ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {cfg.icon}
                {cfg.label}
              </button>
            ))}
          </div>

          {/* 结果列表 */}
          <div className="space-y-1 max-h-72 overflow-y-auto pr-0.5">
            {kbResults.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4 opacity-60">未找到相关内容</p>
            ) : (
              kbResults.map((entry) => (
                <KbCard
                  key={entry.id}
                  entry={entry}
                  expanded={kbExpandedId === entry.id}
                  onToggle={() => setKbExpandedId(kbExpandedId === entry.id ? null : entry.id)}
                />
              ))
            )}
          </div>

          <button
            onClick={() => window.dispatchEvent(new CustomEvent('aquanote:open-module', { detail: 'knowledge' }))}
            className="text-[10px] text-primary hover:underline text-center mt-1"
          >
            查看完整知识库 →
          </button>
        </div>
      </div>
    </aside>
  );
}

function KbCard({ entry, expanded, onToggle }: {
  entry: KnowledgeBaseEntry;
  expanded: boolean;
  onToggle: () => void;
}) {
  const cfg = KB_CATEGORY_MAP[entry.category] || KB_CATEGORY_MAP.water;
  return (
    <div className="border border-border/60 rounded bg-muted/30 overflow-hidden">
      <button onClick={onToggle} className="w-full text-left px-2.5 py-2 flex items-center gap-2 hover:bg-muted/50 transition-colors">
        <span className={`${cfg.color} shrink-0`}>{cfg.icon}</span>
        <span className="text-xs font-medium text-foreground flex-1 min-w-0 truncate">{entry.title}</span>
        {expanded ? <ChevronUp className="w-3 h-3 text-muted-foreground shrink-0" /> : <ChevronDown className="w-3 h-3 text-muted-foreground shrink-0" />}
      </button>
      {expanded && (
        <div className="px-2.5 pb-2.5 border-t border-border/30">
          <p className="text-[11px] text-foreground/80 leading-relaxed mt-2">{entry.content}</p>
          {entry.params && entry.params.length > 0 && (
            <div className="mt-2 space-y-0.5">
              {entry.params.slice(0, 3).map((p, i) => (
                <div key={i} className="flex items-center gap-1 text-[10px]">
                  <span className="text-muted-foreground">{p.name}:</span>
                  <span className="text-primary font-mono">{p.value} {p.unit}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1 mt-2">
            {entry.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{tag}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
