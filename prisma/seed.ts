import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing
  await prisma.submission.deleteMany()
  await prisma.cluster.deleteMany()
  await prisma.projectRecommendation.deleteMany()
  await prisma.infrastructureAsset.deleteMany()

  // 1. Create Clusters
  const cluster1 = await prisma.cluster.create({
    data: {
      title: "Drinking Water Shortage in Summer",
      category: "Water",
      urgencyScore: 95,
      affectedLocality: "Rampur Village"
    }
  })

  const cluster2 = await prisma.cluster.create({
    data: {
      title: "Primary School Roof Damage",
      category: "Education",
      urgencyScore: 88,
      affectedLocality: "Ward 4, City Center"
    }
  })

  const cluster3 = await prisma.cluster.create({
    data: {
      title: "Flooded Internal Drainage Lanes",
      category: "Sanitation",
      urgencyScore: 75,
      affectedLocality: "Shastri Nagar"
    }
  })

  // 2. Create Submissions (Citizens)
  await prisma.submission.createMany({
    data: [
      {
        text: "Hamare gaon mein peene ke pani ki bahut dikkat hai, handpump kharab hai.",
        language: "hi",
        category: "Water",
        severity: "Critical",
        lat: 26.8467, lng: 80.9462,
        locality: "Rampur Village",
        clusterId: cluster1.id
      },
      {
        text: "No drinking water for the last 3 days.",
        language: "en",
        category: "Water",
        severity: "High",
        lat: 26.8470, lng: 80.9470,
        locality: "Rampur Village",
        clusterId: cluster1.id
      },
      {
        text: "School ki chhat barish mein tapakti hai. Bachcho ko problem hoti hai.",
        language: "hi",
        category: "Education",
        severity: "High",
        lat: 26.8500, lng: 80.9500,
        locality: "Ward 4",
        clusterId: cluster2.id
      },
      {
        text: "Drainage is completely blocked near the market area.",
        language: "en",
        category: "Sanitation",
        severity: "Medium",
        lat: 26.8300, lng: 80.9300,
        locality: "Shastri Nagar",
        clusterId: cluster3.id
      },
      // Spam submission
      {
        text: "Vote for ABC party, build statues!",
        language: "en",
        category: "Other",
        severity: "Low",
        lat: 26.8400, lng: 80.9400,
        isSpam: true,
        trustScore: 10
      }
    ]
  })

  // 3. Create Project Recommendations (The AI Output)
  await prisma.projectRecommendation.createMany({
    data: [
      {
        title: "Solar Water Pumping System & Pipeline",
        category: "Water",
        targetLocality: "Rampur Village",
        sroiScore: 94,
        estimatedBeneficiaries: 2500,
        matchedScheme: "Jal Jeevan Mission",
        estimatedCost: "₹45 Lakhs",
        rationale: "Addresses critical water shortage reported by 85+ residents. Replacing manual handpumps with a solar-powered mini-grid provides sustainable long-term ROI."
      },
      {
        title: "Primary School Structural Renovation",
        category: "Education",
        targetLocality: "Ward 4",
        sroiScore: 88,
        estimatedBeneficiaries: 400,
        matchedScheme: "Sarva Shiksha Abhiyan",
        estimatedCost: "₹12 Lakhs",
        rationale: "Urgent roof repair needed before monsoons to prevent school closures and ensure child safety."
      }
    ]
  })

  // 4. Create Infrastructure Assets
  await prisma.infrastructureAsset.createMany({
    data: [
      { name: "Rampur Govt Primary School", type: "School", lat: 26.8505, lng: 80.9505, status: "Needs Repair" },
      { name: "City Hospital", type: "Health Center", lat: 26.8400, lng: 80.9600, status: "Functional" }
    ]
  })

  console.log("Database seeded successfully with JanNiti mock data!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
