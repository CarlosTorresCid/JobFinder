import 'dotenv/config';
import { PrismaClient, JobSourceType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  console.log('Seeding database...');

  // Create default job sources
  const sources = [
    { name: 'InfoJobs API', type: JobSourceType.API, baseUrl: 'https://api.infojobs.net', enabled: true },
    { name: 'Entrada manual', type: JobSourceType.MANUAL, enabled: true },
    { name: 'Tecnoempleo RSS', type: JobSourceType.RSS, baseUrl: 'https://www.tecnoempleo.com', enabled: false },
    { name: 'Empresa directa', type: JobSourceType.COMPANY_CAREERS, enabled: true },
  ];

  for (const source of sources) {
    await prisma.jobSource.upsert({
      where: { id: source.name },
      create: source,
      update: source,
    });
  }

  // Find or create manual source for demo data
  const manualSource = await prisma.jobSource.findFirst({
    where: { type: 'MANUAL' },
  });

  if (manualSource) {
    // Demo job offers
    const demoOffers = [
      {
        title: 'Backend Developer Junior - Java Spring',
        company: 'Acme Corp',
        location: 'Madrid',
        mode: 'REMOTE' as const,
        salaryMin: 28000,
        salaryMax: 35000,
        description: 'Buscamos un desarrollador backend junior con experiencia en Java y Spring Boot para unirse a nuestro equipo.',
        requirements: 'Java, Spring Boot, SQL, API REST. Mínimo 1 año de experiencia.',
        url: 'https://example.com/job/1',
        technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'],
        seniority: 'JUNIOR' as const,
        hash: 'demo-hash-1',
        sourceId: manualSource.id,
      },
      {
        title: 'Full Stack Developer - React + Node.js',
        company: 'TechStart SL',
        location: 'Barcelona',
        mode: 'HYBRID' as const,
        salaryMin: 32000,
        salaryMax: 45000,
        description: 'Startup de tecnología busca desarrollador Full Stack para trabajar en producto propio.',
        requirements: 'React, TypeScript, Node.js, 2+ años de experiencia.',
        url: 'https://example.com/job/2',
        technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
        seniority: 'MID' as const,
        hash: 'demo-hash-2',
        sourceId: manualSource.id,
      },
      {
        title: 'Frontend Developer - React/Vue',
        company: 'Digital Agency',
        location: 'Valencia',
        mode: 'ONSITE' as const,
        salaryMin: 25000,
        salaryMax: 32000,
        description: 'Agencia digital busca frontend developer para proyectos web de clientes.',
        requirements: 'React o Vue, HTML, CSS, JavaScript.',
        url: 'https://example.com/job/3',
        technologies: ['React', 'Vue', 'JavaScript', 'CSS', 'HTML'],
        seniority: 'JUNIOR' as const,
        hash: 'demo-hash-3',
        sourceId: manualSource.id,
      },
    ];

    for (const offer of demoOffers) {
      await prisma.jobOffer.upsert({
        where: { hash: offer.hash },
        create: offer,
        update: {},
      });
    }
  }

  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
