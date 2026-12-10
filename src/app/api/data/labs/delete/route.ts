import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const labId = body.id || body.labId;

    if (!labId || typeof labId !== 'string') {
      return NextResponse.json({ error: 'Lab ID is required' }, { status: 400 });
    }

    const existing = await findByCustomId('labs', labId);
    if (!existing) {
      return NextResponse.json({ error: 'Lab not found', labId }, { status: 404 });
    }

    const deleted = await deleteOne('labs', labId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete lab' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Lab "${existing.name}" deleted successfully`,
      deletedLabId: labId,
    });
  } catch (error: any) {
    console.error('Lab delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}

