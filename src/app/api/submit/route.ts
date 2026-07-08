import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, imageBase64, lat, lng } = body;

    if (!text && !imageBase64) {
      return NextResponse.json({ error: 'No text or image provided' }, { status: 400 });
    }

    // SIMULATED AI PIPELINE (Fallback if OpenAI key is missing or for Hackathon MVP)
    // In a full production environment, we would use openai.chat.completions.create() here.
    const aiCategory = text.toLowerCase().includes('water') ? 'Water' : 
                       text.toLowerCase().includes('school') ? 'Education' : 
                       text.toLowerCase().includes('road') ? 'Infrastructure' : 'Sanitation';
                       
    const aiSeverity = text.toLowerCase().includes('urgent') || text.toLowerCase().includes('dikkat') ? 'Critical' : 'Medium';
    const aiLanguage = text.toLowerCase().includes('hai') || text.toLowerCase().includes('mein') ? 'hi' : 'en';

    // 1. Find or create a matching cluster
    let activeCluster = await prisma.cluster.findFirst({
      where: { category: aiCategory }
    });

    if (!activeCluster) {
      activeCluster = await prisma.cluster.create({
        data: {
          title: `Emerging ${aiCategory} Issue`,
          category: aiCategory,
          urgencyScore: 50,
          affectedLocality: "Unknown Area" // Geocoding could go here
        }
      });
    } else {
      // Increase urgency score as more submissions hit this cluster
      await prisma.cluster.update({
        where: { id: activeCluster.id },
        data: { urgencyScore: Math.min(activeCluster.urgencyScore + 5, 100) }
      });
    }

    // 2. Save submission to Supabase via Prisma
    const submission = await prisma.submission.create({
      data: {
        text: text || "[Image Submission]",
        language: aiLanguage,
        category: aiCategory,
        severity: aiSeverity,
        lat: lat || null,
        lng: lng || null,
        clusterId: activeCluster.id,
        isSpam: false,
        trustScore: 90
      }
    });

    return NextResponse.json({ 
      success: true, 
      submissionId: submission.id,
      aiAnalysis: {
        category: aiCategory,
        severity: aiSeverity,
        matchedClusterId: activeCluster.id
      }
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error. Please check Supabase connection.' }, { status: 500 });
  }
}
