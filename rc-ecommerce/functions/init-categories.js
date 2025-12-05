const admin = require('firebase-admin');
const serviceAccount = require('./winghobbieslko-firebase-adminsdk-fbsvc-9eb535858f.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://winghobbieslko-default-rtdb.firebaseio.com'
});

const db = admin.database();

const categories = [
  { name: 'Motors & ESCs', slug: 'motors-escs', icon: 'fas fa-cog', description: 'Brushless motors & speed controllers', enabled: true, order: 1 },
  { name: 'Batteries & Chargers', slug: 'batteries-chargers', icon: 'fas fa-battery-full', description: 'LiPo batteries & charging systems', enabled: true, order: 2 },
  { name: 'Radios & Servos', slug: 'radios-servos', icon: 'fas fa-microchip', description: 'Transmitters & servo motors', enabled: true, order: 3 },
  { name: 'Propellers', slug: 'propellers', icon: 'fas fa-fan', description: 'Props for all RC aircraft', enabled: true, order: 4 },
  { name: 'Engines', slug: 'engines', icon: 'fas fa-engine', description: 'Nitro & gas engines', enabled: true, order: 5 },
  { name: 'Accessories', slug: 'accessories-materials', icon: 'fas fa-tools', description: 'Tools & materials', enabled: true, order: 6 },
  { name: 'Connectors & Wires', slug: 'connectors-wires', icon: 'fas fa-plug', description: 'Electrical components', enabled: true, order: 7 }
];

async function initCategories() {
  try {
    const categoriesRef = db.ref('categories');
    await categoriesRef.remove();
    
    for (const category of categories) {
      const newCategoryRef = categoriesRef.push();
      await newCategoryRef.set({
        ...category,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      console.log(`✓ Created: ${category.name}`);
    }
    
    console.log('\n✅ All categories initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

initCategories();
