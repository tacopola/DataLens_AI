import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, insights, aiSummary, metadata } = await request.json();

    if (!name || !insights) {
      return NextResponse.json({ error: 'Name and insights are required' }, { status: 400 });
    }

    const analysis = await prisma.analysis.create({
      data: {
        name,
        description: description || '',
        data: {
          insights,
          aiSummary,
          metadata
        },
        userId: session.user.id,
      },
    });

    return NextResponse.json({ 
      success: true, 
      analysis: { id: analysis.id, name: analysis.name }
    });
  } catch (error) {
    console.error('Save analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to save analysis' },
      { status: 500 }
    );
  }
}