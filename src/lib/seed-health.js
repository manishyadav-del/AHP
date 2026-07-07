const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const siteId = 'cmr4ov7l60002uqkwt9s29udq';

async function seed() {
  console.log('🌱 Starting healthcare seed...');

  // 1. Seed Services
  console.log('💼 Seeding Services...');
  const services = [
    {
      title: 'Primary Care & Consultations',
      description: 'Get expert medical guidance, checkups, and diagnostic screenings from certified primary care practitioners.',
      status: 'ACTIVE',
      visible: true,
      sortOrder: 1,
    },
    {
      title: 'Mental Health & Counseling',
      description: 'Connect with licensed therapists for individual, couples, and family counseling sessions in a supportive environment.',
      status: 'ACTIVE',
      visible: true,
      sortOrder: 2,
    },
    {
      title: 'Nutrition & Diet Plan Advice',
      description: 'Personalized dietary strategies and weight management guidelines customized by registered nutritionists.',
      status: 'ACTIVE',
      visible: true,
      sortOrder: 3,
    },
    {
      title: 'Cardiology & Heart Diagnostics',
      description: 'Comprehensive cardiovascular screenings, heart health assessments, and specialized testing services.',
      status: 'ACTIVE',
      visible: true,
      sortOrder: 4,
    }
  ];

  for (const s of services) {
    await prisma.service.create({
      data: {
        siteId,
        ...s
      }
    });
  }

  // 2. Seed Testimonials
  console.log('💬 Seeding Testimonials...');
  const testimonials = [
    {
      clientName: 'Sarah Jenkins (Patient)',
      rating: 5,
      content: 'The care I received at A Health Place was exceptional. The doctors were attentive, kind, and took the time to answer all of my questions.',
      showHide: true,
      sortOrder: 1,
    },
    {
      clientName: 'David Miller (Health Consultant)',
      rating: 5,
      content: 'Booking appointments and retrieving medical resources is incredibly easy. A truly modern, patient-first health platform.',
      showHide: true,
      sortOrder: 2,
    },
    {
      clientName: 'Dr. Robert Vance (Medical Adviser)',
      rating: 5,
      content: 'A Health Place is my primary recommendation for patients seeking reliable medical guidelines, treatments, and local doctor comparisons.',
      showHide: true,
      sortOrder: 3,
    }
  ];

  for (const t of testimonials) {
    await prisma.testimonial.create({
      data: {
        siteId,
        ...t
      }
    });
  }

  // 3. Seed FAQs
  console.log('❓ Seeding FAQs...');
  const faqs = [
    {
      question: 'How do I schedule an appointment?',
      answer: '<p>You can easily schedule an appointment by clicking the <strong>"Get in Touch"</strong> button in the header, or contacting our support line directly.</p>',
      showHide: true,
      sortOrder: 1,
    },
    {
      question: 'Do you accept health insurance?',
      answer: '<p>Yes, we accept major health insurance providers. Please reach out to our administration office to verify your specific coverage details.</p>',
      showHide: true,
      sortOrder: 2,
    },
    {
      question: 'Can I consult with a doctor online?',
      answer: '<p>Yes, telehealth sessions are available for primary care consultations, mental health counseling, and nutritional guidance.</p>',
      showHide: true,
      sortOrder: 3,
    },
    {
      question: 'How long does a general checkup take?',
      answer: '<p>A standard primary care health checkup typically takes between 30 to 45 minutes, depending on the diagnostic screenings required.</p>',
      showHide: true,
      sortOrder: 4,
    }
  ];

  for (const f of faqs) {
    await prisma.faq.create({
      data: {
        siteId,
        ...f
      }
    });
  }

  // 4. Seed Team Members
  console.log('👥 Seeding Team Members...');
  const team = [
    {
      name: 'Dr. Jane Smith',
      role: 'Chief Medical Officer',
      bio: 'Over 15 years of experience in family medicine and clinical guidance.',
      sortOrder: 1,
    },
    {
      name: 'Dr. John Doe',
      role: 'Head of Cardiology',
      bio: 'Board-certified cardiologist specializing in preventative medicine and diagnostics.',
      sortOrder: 2,
    },
    {
      name: 'Sarah Jenkins',
      role: 'Lead Nutritionist',
      bio: 'Registered dietitian focused on lifestyle wellness and medical nutrition therapy.',
      sortOrder: 3,
    }
  ];

  for (const tm of team) {
    await prisma.teamMember.create({
      data: {
        siteId,
        ...tm
      }
    });
  }

  // 5. Seed Legal Pages (Terms, Cookie, Disclaimer, Refund)
  console.log('⚖️ Seeding Legal Pages...');
  const legalPages = [
    {
      type: 'terms',
      title: 'Terms & Conditions',
      content: '<h2>1. Acceptance of Terms</h2><p>By accessing and using this website, you agree to comply with and be bound by these Terms and Conditions.</p><h2>2. Medical Disclaimer</h2><p>The content provided on this website is for informational purposes only and does not constitute medical advice or substitute professional diagnosis.</p>',
      published: true
    },
    {
      type: 'cookie',
      title: 'Cookie Policy',
      content: '<h2>1. What Are Cookies</h2><p>This site uses cookies to improve your user experience. Cookies are small data files placed on your device.</p><h2>2. Managing Cookies</h2><p>You can configure your browser preferences to decline or delete cookies at any time.</p>',
      published: true
    },
    {
      type: 'disclaimer',
      title: 'Disclaimer',
      content: '<h2>1. General Information Only</h2><p>All information provided on A Health Place is published in good faith and for general informational purposes only. We do not make any warranties about the completeness, reliability, or accuracy of this information.</p>',
      published: true
    },
    {
      type: 'refund',
      title: 'Refund Policy',
      content: '<h2>1. Consultations Refunds</h2><p>If you need to cancel a telehealth consultation, please notify us at least 24 hours in advance to receive a full refund.</p><h2>2. Admin Processing</h2><p>Refunds will be processed back to the original payment method within 5 to 7 business days.</p>',
      published: true
    }
  ];

  for (const lp of legalPages) {
    await prisma.legalPage.upsert({
      where: {
        id: `lp_seed_${lp.type}`
      },
      update: {
        ...lp
      },
      create: {
        id: `lp_seed_${lp.type}`,
        siteId,
        ...lp
      }
    });
  }

  console.log('✅ Seeding completed successfully!');
}

seed()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
