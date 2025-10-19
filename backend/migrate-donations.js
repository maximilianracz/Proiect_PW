// Script de migrare pentru actualizarea datelor existente
// Rulează acest script o singură dată pentru a actualiza donațiile existente

const mongoose = require('mongoose');
const Donation = require('./models/Donatie');

async function migrateDonations() {
  try {
    console.log('Începe migrarea donațiilor...');
    
    // Conectează-te la baza de date
    await mongoose.connect('mongodb://localhost:27017/clothes_donation_app');
    console.log('Conectat la baza de date');
    
    // Găsește toate donațiile
    const donations = await Donation.find({});
    console.log(`Găsite ${donations.length} donații pentru migrare`);
    
    for (const donation of donations) {
      let needsUpdate = false;
      
      for (const produs of donation.produse) {
        // Dacă produsul nu are câmpul cantitateDonata, îl adaugă
        if (produs.cantitateDonata === undefined || produs.cantitateDonata === null) {
          // Dacă produsul este marcat ca donat, setează cantitateDonata = cantitate
          if (produs.donat) {
            produs.cantitateDonata = produs.cantitate;
          } else {
            produs.cantitateDonata = 0;
          }
          needsUpdate = true;
        }
        
        // Dacă produsul nu are câmpul donatii, îl adaugă
        if (!produs.donatii || !Array.isArray(produs.donatii)) {
          produs.donatii = [];
          if (produs.donat && produs.donatedBy) {
            produs.donatii.push({
              cantitate: produs.cantitate,
              donatedBy: produs.donatedBy,
              dataDonatie: new Date()
            });
          }
          needsUpdate = true;
        }
      }
      
      if (needsUpdate) {
        await donation.save();
        console.log(`Actualizată donația: ${donation.nume} (${donation._id})`);
      }
    }
    
    console.log('Migrarea s-a finalizat cu succes!');
    process.exit(0);
  } catch (error) {
    console.error('Eroare la migrare:', error);
    process.exit(1);
  }
}

// Rulează migrarea doar dacă scriptul este executat direct
if (require.main === module) {
  migrateDonations();
}

module.exports = migrateDonations;