import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { code } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Department code is required' }, { status: 400 });
    }

    const existing = await findByCustomId('departments', code);
    if (!existing) {
      return NextResponse.json({ error: 'Department not found', code }, { status: 404 });
    }

    const deleted = await deleteOne('departments', code);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete department' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Department "${existing.name}" deleted successfully`,
      deletedCode: code,
    });
  } catch (error: any) {
    console.error('Department delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}

