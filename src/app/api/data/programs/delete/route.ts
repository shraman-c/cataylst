import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { programId } = body;

    if (!programId || typeof programId !== 'string') {
      return NextResponse.json({ error: 'programId is required' }, { status: 400 });
    }

    const existing = await findByCustomId('programs', programId);
    if (!existing) {
      return NextResponse.json({ error: 'Program not found', programId }, { status: 404 });
    }

    const deleted = await deleteOne('programs', programId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete program' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Program "${existing.name}" deleted successfully`,
      deletedProgramId: programId,
    });
  } catch (error: any) {
    console.error('Program delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
