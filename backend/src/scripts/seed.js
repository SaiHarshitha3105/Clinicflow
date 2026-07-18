const mongoose = require('mongoose');

async function seedData() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:56980/');
    const db = mongoose.connection.db;

    const clinicsCollection = db.collection('clinics');
    const clinic = await clinicsCollection.findOne({ name: 'Healthy Clinic' });

    if (!clinic) {
      console.log('Healthy Clinic not found!');
      return;
    }

    const clinicId = clinic._id;

    // Clear old tokens for this clinic
    const tokensCollection = db.collection('tokens');
    await tokensCollection.deleteMany({ clinicId: clinicId });

    console.log('Cleared old data for Healthy Clinic.');

    // Generate mock tokens (Completed)
    const mockTokens = [];
    const firstNames = ['John', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'William', 'Sophia', 'James', 'Isabella'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    const reasons = ['Routine Checkup', 'Fever', 'Back Pain', 'Cough', 'Blood Test', 'Vaccination', 'Consultation', 'Headache'];

    for (let i = 1; i <= 25; i++) {
      const isCompleted = i <= 20;
      const isConsulting = i === 21;
      
      let status = 'WAITING';
      if (isCompleted) status = 'COMPLETED';
      else if (isConsulting) status = 'CONSULTING';

      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      
      mockTokens.push({
        clinicId: clinicId,
        tokenNumber: `A${i.toString().padStart(3, '0')}`,
        patientName: `${firstName} ${lastName}`,
        phoneNumber: `555-01${Math.floor(10 + Math.random() * 90)}`,
        status: status,
        consultationNotes: isCompleted ? `Patient complained of ${reasons[Math.floor(Math.random() * reasons.length)]}. Prescribed standard medication.` : null,
        paymentStatus: Math.random() > 0.2 ? 'PAID' : 'UNPAID',
        paymentMethod: Math.random() > 0.5 ? 'CARD' : 'CASH',
        amount: Math.floor(50 + Math.random() * 150),
        vitals: {
          bp: `${110 + Math.floor(Math.random() * 20)}/${70 + Math.floor(Math.random() * 15)}`,
          heartRate: `${60 + Math.floor(Math.random() * 40)} bpm`,
          temp: `${97 + Math.floor(Math.random() * 3)} F`,
          weight: `${120 + Math.floor(Math.random() * 80)} lbs`
        },
        createdAt: new Date(Date.now() - (30 - i) * 15 * 60000), // Stagger times
        updatedAt: new Date()
      });
    }

    await tokensCollection.insertMany(mockTokens);
    console.log(`Successfully seeded ${mockTokens.length} tokens for Healthy Clinic!`);
    
    // Create some fake analytics
    const analyticsCollection = db.collection('analytics');
    await analyticsCollection.deleteMany({ clinicId: clinicId });
    
    const today = new Date();
    today.setHours(0,0,0,0);
    
    await analyticsCollection.insertOne({
      clinicId: clinicId,
      date: today,
      totalPatients: 20,
      averageWaitTime: 18,
      totalRevenue: 2450,
      patientsByHour: [
        { hour: 9, count: 2 },
        { hour: 10, count: 5 },
        { hour: 11, count: 4 },
        { hour: 12, count: 3 },
        { hour: 13, count: 6 }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('Successfully seeded analytics data.');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
