import { NextRequest, NextResponse } from 'next/server';
import { findByCustomId, update } from '@/server/sqlite';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { programId, updates } = body;

    if (!programId || !updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'programId and updates object are required' }, { status: 400 });
    }

    const existing = await findByCustomId('programs', programId);
    if (!existing) {
      return NextResponse.json({ error: 'Program not found', programId }, { status: 404 });
    }

    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.code !== undefined) dbUpdates.code = updates.code;
    if (updates.totalSemesters !== undefined) dbUpdates.total_semesters = Number(updates.totalSemesters);
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.isNEP !== undefined) dbUpdates.is_nep = Boolean(updates.isNEP);

    const updated = await update('programs', programId, dbUpdates);
    if (!updated) {
      return NextResponse.json({ error: 'Failed to update program' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Program updated successfully',
      program: {
        id: updated.custom_id,
        name: updated.name,
        code: updated.code,
        totalSemesters: updated.total_semesters || 8,
        description: updated.description || '',
        isNEP: Boolean(updated.is_nep),
      },
    });
  } catch (error: any) {
    console.error('Program update error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
