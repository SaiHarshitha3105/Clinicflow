const mongoose = require('mongoose');

async function clearData() {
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

    // Clear tokens
    const tokensCollection = db.collection('tokens');
    const tokenResult = await tokensCollection.deleteMany({ clinicId: clinicId });
    console.log(`Cleared ${tokenResult.deletedCount} tokens for Healthy Clinic.`);

    // Clear analytics
    const analyticsCollection = db.collection('analytics');
    const analyticsResult = await analyticsCollection.deleteMany({ clinicId: clinicId });
    console.log(`Cleared ${analyticsResult.deletedCount} analytics records for Healthy Clinic.`);

    // Also clear emergency events just in case
    const emergencyCollection = db.collection('emergencyevents');
    const emergencyResult = await emergencyCollection.deleteMany({ clinicId: clinicId });
    console.log(`Cleared ${emergencyResult.deletedCount} emergency events for Healthy Clinic.`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

clearData();
