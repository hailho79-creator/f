// ============================================================
// OGENTI IDE - Files API Route
// ============================================================

import { NextResponse } from 'next/server';

interface VirtualFileData {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'directory';
  content: string;
  language: string;
  lastModifiedBy: string;
  lastModifiedAt: number;
}

// In-memory file store (would be replaced with actual storage in production)
const fileStore: Map<string, VirtualFileData> = new Map();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fileId = searchParams.get('id');
  const path = searchParams.get('path');

  if (fileId) {
    const file = fileStore.get(fileId);
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: file });
  }

  // Return all files
  const files = Array.from(fileStore.values());
  return NextResponse.json({
    success: true,
    data: files,
    count: files.length,
    timestamp: Date.now(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, fileId, content, name, path, agentId } = body;

    switch (action) {
      case 'create': {
        const newFile: VirtualFileData = {
          id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name,
          path,
          type: 'file',
          content: content || '',
          language: detectLanguage(name),
          lastModifiedBy: agentId || 'system',
          lastModifiedAt: Date.now(),
        };
        fileStore.set(newFile.id, newFile);
        return NextResponse.json({ success: true, data: newFile }, { status: 201 });
      }

      case 'update': {
        const file = fileStore.get(fileId);
        if (!file) {
          return NextResponse.json(
            { success: false, error: 'File not found' },
            { status: 404 }
          );
        }
        file.content = content;
        file.lastModifiedBy = agentId || 'system';
        file.lastModifiedAt = Date.now();
        return NextResponse.json({ success: true, data: file });
      }

      case 'delete': {
        const existed = fileStore.delete(fileId);
        if (!existed) {
          return NextResponse.json(
            { success: false, error: 'File not found' },
            { status: 404 }
          );
        }
        return NextResponse.json({ success: true, message: 'File deleted' });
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

function detectLanguage(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const langMap: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    json: 'json', css: 'css', html: 'html', md: 'markdown', py: 'python',
    rs: 'rust', go: 'go', txt: 'plaintext',
  };
  return langMap[ext] || 'plaintext';
}
