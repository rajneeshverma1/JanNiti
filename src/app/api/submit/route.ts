import { NextResponse } from 'next/server';
import { dummyStats, dummyClusters } from '@/lib/data';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, imageBase64 } = body;

    if (!text && !imageBase64) {
      return NextResponse.json({ error: 'No text or image provided' }, { status: 400 });
    }

    // SIMULATED AI PIPELINE
    const aiCategory = text?.toLowerCase().includes('water') ? 'Water' : 
                       text?.toLowerCase().includes('school') ? 'Education' : 
                       text?.toLowerCase().includes('road') ? 'Infrastructure' : 'Sanitation';
                       
    const aiSeverity = text?.toLowerCase().includes('urgent') || text?.toLowerCase().includes('dikkat') ? 'Critical' : 'Medium';

    // Simulate network delay for AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // MUTATE IN-MEMORY DATA
    dummyStats.totalSubmissions += 1;
    
    let existingCluster = dummyClusters.find(c => c.category === aiCategory);
    if (existingCluster) {
      existingCluster.urgencyScore = Math.min(existingCluster.urgencyScore + 5, 100);
      existingCluster.submissions?.push({
        id: Math.random().toString(),
        text: text || "[Voice/Image]",
        language: 'hi',
        category: aiCategory,
        severity: aiSeverity,
        isSpam: false,
        trustScore: 90,
        lat: null, lng: null,
        createdAt: new Date(),
        clusterId: existingCluster.id
      });
    } else {
      dummyStats.activeClusters += 1;
      const newClusterId = 'c_' + Math.random().toString();
      dummyClusters.push({
        id: newClusterId,
        title: `Emerging ${aiCategory} Issue`,
        category: aiCategory,
        urgencyScore: 50,
        affectedLocality: 'Unknown Area',
        createdAt: new Date(),
        submissions: [{
          id: Math.random().toString(),
          text: text || "[Voice/Image]",
          language: 'hi',
          category: aiCategory,
          severity: aiSeverity,
          isSpam: false,
          trustScore: 90,
          lat: null, lng: null,
          createdAt: new Date(),
          clusterId: newClusterId
        }]
      });
    }

    return NextResponse.json({ 
      success: true, 
      submissionId: 'simulated-' + Math.random(),
      aiAnalysis: {
        category: aiCategory,
        severity: aiSeverity,
        matchedClusterId: existingCluster ? existingCluster.id : dummyClusters[dummyClusters.length - 1].id
      }
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error.' }, { status: 500 });
  }
}
