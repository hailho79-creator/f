// ============================================================
// OGENTI IDE - Todos API Route
// ============================================================

import { NextResponse } from 'next/server';

interface TodoData {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'done' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeId: string | null;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

const todoStore: Map<string, TodoData> = new Map();

// Initialize with default todos
const defaultTodos: TodoData[] = [
  {
    id: 'todo-1',
    title: '프로젝트 초기 구조 설계',
    description: '컴포넌트 구조와 디렉토리 레이아웃 결정',
    status: 'done',
    priority: 'high',
    assigneeId: 'agent-architect',
    createdBy: 'agent-architect',
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 1800000,
    tags: ['architecture', 'setup'],
  },
  {
    id: 'todo-2',
    title: 'UI 컴포넌트 구현',
    description: 'Header, Main, Footer 컴포넌트 구현',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'agent-frontend',
    createdBy: 'agent-architect',
    createdAt: Date.now() - 1800000,
    updatedAt: Date.now() - 600000,
    tags: ['frontend', 'ui'],
  },
  {
    id: 'todo-3',
    title: 'API 엔드포인트 설계',
    description: 'REST API 엔드포인트 설계 및 구현',
    status: 'pending',
    priority: 'medium',
    assigneeId: 'agent-backend',
    createdBy: 'agent-architect',
    createdAt: Date.now() - 900000,
    updatedAt: Date.now() - 900000,
    tags: ['backend', 'api'],
  },
];

defaultTodos.forEach(todo => todoStore.set(todo.id, todo));

export async function GET() {
  const todos = Array.from(todoStore.values());
  return NextResponse.json({
    success: true,
    data: todos,
    count: todos.length,
    stats: {
      total: todos.length,
      pending: todos.filter(t => t.status === 'pending').length,
      inProgress: todos.filter(t => t.status === 'in_progress').length,
      done: todos.filter(t => t.status === 'done').length,
      blocked: todos.filter(t => t.status === 'blocked').length,
    },
    timestamp: Date.now(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, todoId, data } = body;

    switch (action) {
      case 'create': {
        const newTodo: TodoData = {
          id: `todo-${Date.now()}`,
          title: data.title,
          description: data.description || '',
          status: 'pending',
          priority: data.priority || 'medium',
          assigneeId: data.assigneeId || null,
          createdBy: data.createdBy || 'human',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          tags: data.tags || [],
        };
        todoStore.set(newTodo.id, newTodo);
        return NextResponse.json({ success: true, data: newTodo }, { status: 201 });
      }

      case 'update': {
        const todo = todoStore.get(todoId);
        if (!todo) {
          return NextResponse.json(
            { success: false, error: 'Todo not found' },
            { status: 404 }
          );
        }
        Object.assign(todo, data, { updatedAt: Date.now() });
        return NextResponse.json({ success: true, data: todo });
      }

      case 'delete': {
        const existed = todoStore.delete(todoId);
        if (!existed) {
          return NextResponse.json(
            { success: false, error: 'Todo not found' },
            { status: 404 }
          );
        }
        return NextResponse.json({ success: true, message: 'Todo deleted' });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
